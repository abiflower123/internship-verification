const QRCode = require('qrcode');

/**
 * Generates QR code as Data URL
 * @param {string} url - The URL to encode in QR code
 * @returns {Promise<string>} - Base64 encoded QR code image
 */
const generateQRCode = async (url) => {
  try {
    const qrCodeDataURL = await QRCode.toDataURL(url, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      quality: 0.95,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
      width: 300,
    });
    return qrCodeDataURL;
  } catch (error) {
    console.error('QR Code Generation Error:', error);
    throw new Error('Failed to generate QR code');
  }
};

module.exports = { generateQRCode };