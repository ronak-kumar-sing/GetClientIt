const { google } = require('googleapis');

class GoogleSheetsService {

    getAuthClient(accessToken) {
        const auth = new google.auth.OAuth2();
        auth.setCredentials({ access_token: accessToken });
        return auth;
    }

    async createSheet(accessToken, title) {
        try {
            const auth = this.getAuthClient(accessToken);
            const sheets = google.sheets({ version: 'v4', auth });

            const resource = {
                properties: {
                    title: title || `Lead Research - ${new Date().toLocaleDateString()}`,
                },
            };

            const response = await sheets.spreadsheets.create({
                resource,
                fields: 'spreadsheetId,spreadsheetUrl',
            });

            const spreadsheetId = response.data.spreadsheetId;
            const spreadsheetUrl = response.data.spreadsheetUrl;

            // Initialize Headers
            await this.initializeHeaders(sheets, spreadsheetId);

            return { spreadsheetId, spreadsheetUrl };
        } catch (error) {
            console.error('Error creating sheet:', error.message);
            throw error;
        }
    }

    async initializeHeaders(sheetsClient, spreadsheetId) {
        const headers = [
            "Business Name", "Phone", "Email", "Address", "Category",
            "Website", "Has Website", "Google Rating", "Google Reviews",
            "Missing Assets", "Website Issues", "Priority Level",
            "Priority Reason", "Recommended Services", "Lead Quality Score",
            "Outreach Channel", "Pain Point", "Notes", "Research Date", "Source"
        ];

        await sheetsClient.spreadsheets.values.update({
            spreadsheetId,
            range: 'Sheet1!A1',
            valueInputOption: 'RAW',
            resource: {
                values: [headers]
            }
        });

        // Formatting: Bold headers and freeze top row
        await sheetsClient.spreadsheets.batchUpdate({
            spreadsheetId,
            resource: {
                requests: [
                    {
                        repeatCell: {
                            range: {
                                sheetId: 0,
                                startRowIndex: 0,
                                endRowIndex: 1
                            },
                            cell: {
                                userEnteredFormat: {
                                    textFormat: { bold: true }
                                }
                            },
                            fields: 'userEnteredFormat.textFormat.bold'
                        }
                    },
                    {
                        updateSheetProperties: {
                            properties: {
                                sheetId: 0,
                                gridProperties: {
                                    frozenRowCount: 1
                                }
                            },
                            fields: 'gridProperties.frozenRowCount'
                        }
                    }
                ]
            }
        });
    }

    async appendLeads(accessToken, spreadsheetId, leads) {
        try {
            const auth = this.getAuthClient(accessToken);
            const sheets = google.sheets({ version: 'v4', auth });

            const rows = leads.map(lead => [
                lead.name || '',
                lead.phone || '',
                lead.email || '', // Often not available from Maps, but good placeholder
                lead.address || '',
                lead.analysis?.category || lead.category || '',
                lead.website || '',
                lead.website ? 'Yes' : 'No',
                lead.rating || '',
                lead.reviews || '',
                (lead.analysis?.missing_assets || []).join(', '),
                (lead.analysis?.website_issues || []).join(', '),
                lead.analysis?.priority_level || '',
                lead.analysis?.priority_reason || '',
                (lead.analysis?.recommended_services || []).join(', '),
                lead.analysis?.lead_quality_score || '',
                lead.analysis?.outreach_approach || '',
                lead.analysis?.pain_point || '',
                '', // Notes
                new Date().toISOString().split('T')[0],
                'AI Lead Platform'
            ]);

            await sheets.spreadsheets.values.append({
                spreadsheetId,
                range: 'Sheet1!A2',
                valueInputOption: 'USER_ENTERED', // Helps with formatting needed for numbers/dates
                resource: {
                    values: rows
                }
            });

            return true;

        } catch (error) {
            console.error('Error appending leads:', error.message);
            throw error;
        }
    }
}

module.exports = new GoogleSheetsService();
