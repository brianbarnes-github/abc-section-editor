const fs = require('fs');
const path = require('path');

const releaseDir = path.join(__dirname, '../release');
const oldPath = path.join(releaseDir, 'win-unpacked');
const newPath = path.join(releaseDir, 'abc-section-editor');

// Check if win-unpacked folder exists
if (fs.existsSync(oldPath)) {
    // Remove existing abc-section-editor folder if it exists
    if (fs.existsSync(newPath)) {
        fs.rmSync(newPath, { recursive: true, force: true });
        console.log('Removed existing abc-section-editor folder');
    }
    
    // Rename win-unpacked to abc-section-editor
    fs.renameSync(oldPath, newPath);
    console.log('Renamed win-unpacked to abc-section-editor');
} else {
    console.log('win-unpacked folder not found, no rename needed');
}