const googleSheetsService = require('../../../src/services/googleSheetsService');
const { google } = require('googleapis');

jest.mock('googleapis', () => {
    const mockSheets = {
        spreadsheets: {
            create: jest.fn(),
            values: {
                update: jest.fn(),
                append: jest.fn()
            },
            batchUpdate: jest.fn()
        }
    };
    return {
        google: {
            auth: {
                OAuth2: jest.fn().mockImplementation(() => ({
                    setCredentials: jest.fn()
                }))
            },
            sheets: jest.fn(() => mockSheets)
        }
    };
});

describe('GoogleSheetsService', () => {
    let mockSheets;

    beforeEach(() => {
        mockSheets = google.sheets();
        jest.clearAllMocks();
    });

    it('createSheet should call spreadsheets.create', async () => {
        mockSheets.spreadsheets.create.mockResolvedValue({
            data: { spreadsheetId: '123', spreadsheetUrl: 'http://sheet.com' }
        });

        const result = await googleSheetsService.createSheet('token', 'Test Sheet');

        expect(result.spreadsheetId).toBe('123');
        expect(mockSheets.spreadsheets.create).toHaveBeenCalled();
        expect(mockSheets.spreadsheets.values.update).toHaveBeenCalled(); // headers init
    });

    it('appendLeads should call spreadsheets.values.append', async () => {
        mockSheets.spreadsheets.values.append.mockResolvedValue({});

        const leads = [{ name: 'Test' }];
        await googleSheetsService.appendLeads('token', '123', leads);

        expect(mockSheets.spreadsheets.values.append).toHaveBeenCalled();
    });
});
