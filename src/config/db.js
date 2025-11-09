import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI manquant dans le fichier .env');
  }
  
  try {
    await mongoose.connect(uri);
    console.log('✅ MongoDB connecté avec succès');
  } catch (error) {
    console.error('❌ Erreur de connexion MongoDB:', error.message);
    console.error('\n💡 Assurez-vous que MongoDB est en cours d\'exécution:');
    console.error('   - Local: mongod ou brew services start mongodb-community');
    throw error;
  }
}
