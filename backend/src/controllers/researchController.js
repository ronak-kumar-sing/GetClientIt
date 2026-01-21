const googleMapsService = require('../services/googleMapsService');
const geminiService = require('../services/geminiService');
const googleSheetsService = require('../services/googleSheetsService');
const Search = require('../models/Search');
const User = require('../models/User');

exports.startResearch = async (req, res) => {
    const { location, category, limit = 10 } = req.body;
    const userId = req.user.id; // From auth middleware

    if (!location || !category) {
        return res.status(400).json({ message: 'Location and Category are required' });
    }

    // user needs a robust Google Access Token. 
    // We can either use the one from DB (if fresh) or rely on client sending it.
    // The Prompt says: "POST /api/research/start - Accepts: { ..., userId, accessToken }" ?? 
    // Wait, usually client sends App JWT for auth, but we need Google Access Token for Sheets API.
    // Option A: Use the one user just got from login (passed in body).
    // Option B: Refresh it on backend using Refresh Token.
    // The propmt says: "Validates all inputs... Calls googleSheetsService to save results".
    // googleSheetsService needs accessToken.
    // Let's assume we use the one passed in body OR stored in DB. 
    // To keep it simple per prompt asking "accessToken" in body:

    let accessToken = req.body.accessToken;

    // If not in body, try to get from DB and refresh if needed? 
    // For Phase 1, relying on frontend passing it or just using what's in DB if valid.
    // Let's stick to using what we have. 

    // Create Search Record
    const search = new Search({
        user: userId,
        location,
        category,
        limit,
        status: 'processing'
    });
    await search.save();

    try {
        // 1. Search Businesses
        console.log(`Searching for ${category} in ${location}...`);
        const businesses = await googleMapsService.searchBusinesses(location, category, limit);

        const analyzedLeads = [];
        let qualityLeadsCount = 0;

        // 2. Analyze with Gemini
        console.log(`Analyzing ${businesses.length} businesses...`);
        for (const business of businesses) {
            const analysis = await geminiService.analyzeBusiness(business);

            // Flatten/Combine structure
            const lead = {
                ...business,
                analysis
            };

            if (analysis.lead_quality_score >= 6) {
                qualityLeadsCount++;
            }
            analyzedLeads.push(lead);
        }

        // 3. Save to Google Sheets
        // We need a valid access token.
        if (!accessToken) {
            const user = await User.findById(userId);
            accessToken = user.accessToken; // fallback
        }

        console.log('Creating Google Sheet...');
        const sheetName = `${category} in ${location} - ${new Date().toISOString().split('T')[0]}`;
        const { spreadsheetUrl, spreadsheetId } = await googleSheetsService.createSheet(accessToken, sheetName);

        console.log('Appending leads...');
        await googleSheetsService.appendLeads(accessToken, spreadsheetId, analyzedLeads);

        // 4. Update Search Record
        search.status = 'completed';
        search.totalFound = analyzedLeads.length;
        search.qualityLeads = qualityLeadsCount;
        search.sheetUrl = spreadsheetUrl;
        await search.save();

        res.json({
            success: true,
            message: 'Research completed successfully',
            sheetUrl: spreadsheetUrl,
            totalFound: analyzedLeads.length,
            qualityLeads: qualityLeadsCount,
            results: analyzedLeads
        });

    } catch (error) {
        console.error('Research Process Error:', error);
        search.status = 'failed';
        search.error = error.message;
        await search.save();

        res.status(500).json({
            success: false,
            message: 'Research failed',
            error: error.message
        });
    }
};

exports.getHistory = async (req, res) => {
    try {
        const history = await Search.find({ user: req.user.id })
            .sort({ createdAt: -1 })
            .limit(20);
        res.json({ success: true, history });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
