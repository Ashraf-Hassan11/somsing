const fs = require('fs');
const path = require('path');

const resourcesDir = path.join(__dirname, '../resources');
const imagesDir = path.join(resourcesDir, 'images');
const videosDir = path.join(resourcesDir, 'videos');
const outputFilePath = path.join(__dirname, '../resources.json');

const resources = [];

function processDirectory(directory, mediaType) {
  const files = fs.readdirSync(directory);
  files.forEach(file => {
    const fileName = path.parse(file).name;
    resources.push({
      name: fileName,
      media_type: mediaType,
      category: '',
      path: `/resources/${mediaType}s/${file}`
    });
  });
}

try {
  if (fs.existsSync(imagesDir)) {
    processDirectory(imagesDir, 'image');
  }
  if (fs.existsSync(videosDir)) {
    processDirectory(videosDir, 'video');
  }

  fs.writeFileSync(outputFilePath, JSON.stringify(resources, null, 2));
  console.log(`Successfully generated ${outputFilePath}`);
} catch (error) {
  console.error('Error generating resources.json:', error);
}
