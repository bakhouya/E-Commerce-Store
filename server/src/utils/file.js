


const env = require('../config/env');

const buildFileUrl = (relativePath) => {
    if (!relativePath) return null;
    if (relativePath.startsWith('http://') || relativePath.startsWith('https://')) {
        return relativePath ; 
    }
    return `${env.APP_URL}${relativePath}`;
};

module.exports = { buildFileUrl };