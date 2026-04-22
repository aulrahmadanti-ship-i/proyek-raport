const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs').promises;

class PDFService {
  /**
   * Generate Rapor PDF
   * @param {Object} raporData - Rapor data with student, grades, attendance
   * @param {string} htmlTemplate - Rendered HTML template
   * @param {string} outputPath - Where to save PDF
   */
  static async generateRaporPDF(raporData, htmlTemplate, outputPath) {
    let browser;
    try {
      browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });

      const page = await browser.newPage();
      await page.setContent(htmlTemplate, { waitUntil: 'networkidle0' });
      
      // Set PDF options for A4 format
      await page.pdf({
        path: outputPath,
        format: 'A4',
        margin: { top: '0.5in', right: '0.5in', bottom: '0.5in', left: '0.5in' },
        printBackground: true
      });

      return { success: true, path: outputPath };
    } catch (error) {
      console.error('Error in PDFService.generateRaporPDF:', error);
      throw error;
    } finally {
      if (browser) {
        await browser.close();
      }
    }
  }

  /**
   * Generate CV PDF
   * @param {Object} cvData - CV data
   * @param {string} htmlTemplate - Rendered HTML template
   * @param {string} outputPath - Where to save PDF
   */
  static async generateCVPDF(cvData, htmlTemplate, outputPath) {
    let browser;
    try {
      browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });

      const page = await browser.newPage();
      await page.setContent(htmlTemplate, { waitUntil: 'networkidle0' });
      
      await page.pdf({
        path: outputPath,
        format: 'A4',
        margin: { top: '0.5in', right: '0.5in', bottom: '0.5in', left: '0.5in' },
        printBackground: true
      });

      return { success: true, path: outputPath };
    } catch (error) {
      console.error('Error in PDFService.generateCVPDF:', error);
      throw error;
    } finally {
      if (browser) {
        await browser.close();
      }
    }
  }

  /**
   * Clean up old PDFs
   * @param {string} filePath - File to delete
   */
  static async deletePDF(filePath) {
    try {
      await fs.unlink(filePath);
      return true;
    } catch (error) {
      console.error('Error deleting PDF:', error);
      return false;
    }
  }

  /**
   * Create directories if they don't exist
   * @param {string} dirPath - Directory path
   */
  static async ensureDir(dirPath) {
    try {
      await fs.mkdir(dirPath, { recursive: true });
      return true;
    } catch (error) {
      console.error('Error creating directory:', error);
      return false;
    }
  }
}

module.exports = PDFService;
