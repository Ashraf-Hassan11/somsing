const fs = require('fs');
const path = require('path');

const resourcesFilePath = path.join(__dirname, '../resources.json');
const resources = JSON.parse(fs.readFileSync(resourcesFilePath, 'utf-8'));

const uncategorized = resources.filter(resource => resource.category === 'uncategorized');

console.log('Uncategorized Items:');
console.log(JSON.stringify(uncategorized.map(item => item.name), null, 2));
