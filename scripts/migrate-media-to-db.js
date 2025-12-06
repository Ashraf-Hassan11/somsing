import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { addMediaFile } from '../server/src/services/mediaService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read the resources.json file
const resourcesPath = './resources.json';
const resources = JSON.parse(fs.readFileSync(resourcesPath, 'utf8'));

async function migrateMediaToDatabase() {
  console.log('🚀 Starting media metadata migration to database...');
  
  let successCount = 0;
  let errorCount = 0;
  
  for (const resource of resources) {
    try {
      const { name, category, media_type, path } = resource;
      
      // Add the media file record to database
      await addMediaFile(name, category, media_type, path);
      console.log(`✅ Added: ${name} (${media_type}) - ${path}`);
      successCount++;
      
    } catch (error) {
      console.error(`❌ Error adding ${resource.name}:`, error.message);
      errorCount++;
    }
  }
  
  console.log('\n📊 Migration Summary:');
  console.log(`✅ Successfully added: ${successCount} records`);
  console.log(`❌ Errors: ${errorCount} records`);
  console.log(`📁 Total processed: ${resources.length} entries`);
}

// Run the migration
migrateMediaToDatabase().catch(console.error); 