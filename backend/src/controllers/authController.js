const { google } = require('googleapis');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../config/config');

const oauth2Client = new google.auth.OAuth2(
    config.google.clientId,
    config.google.clientSecret,
    config.google.redirectUri
);

exports.googleAuth = async (req, res) => {
    try {
        const { code } = req.body;
        if (!code) {
            return res.status(400).json({ message: 'Authorization code is required' });
        }

        // Exchange code for tokens
        const { tokens } = await oauth2Client.getToken(code);
        oauth2Client.setCredentials(tokens);

        // Get user info
        const service = google.oauth2({ version: 'v2', auth: oauth2Client });
        const { data: googleUser } = await service.userinfo.get();

        // Find or create user
        let user = await User.findOne({ googleId: googleUser.id });

        if (!user) {
            user = new User({
                googleId: googleUser.id,
                email: googleUser.email,
                name: googleUser.name,
                picture: googleUser.picture,
                refreshToken: tokens.refresh_token // Only returned on first consent or if access_type=offline
            });
        } else if (tokens.refresh_token) {
            // Update refresh token if provided
            user.refreshToken = tokens.refresh_token;
        }

        // Always update access token just in case
        user.accessToken = tokens.access_token;

        await user.save();

        // Generate App JWT
        const token = jwt.sign(
            { id: user._id, email: user.email },
            config.jwtSecret,
            { expiresIn: '7d' }
        );

        res.json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                picture: user.picture
            }
        });

    } catch (error) {
        console.error('Auth Error:', error);
        res.status(500).json({ message: 'Authentication failed', error: error.message });
    }
};

exports.verifyToken = async (req, res) => {
    // This endpoint assumes the auth middleware has already run and attached req.user
    // If not, we could verify here, but better to rely on middleware.
    // For now, checks if req.user exists.
    try {
        const user = await User.findById(req.user.id).select('-refreshToken -accessToken'); // Don't send sensitive tokens
        if (!user) return res.status(404).json({ message: 'User not found' });

        res.json({ success: true, user });
    } catch (error) {
        res.status(500).json({ message: 'Verification failed' });
    }
};
