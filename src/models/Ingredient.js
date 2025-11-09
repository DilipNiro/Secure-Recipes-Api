import mongoose from 'mongoose';
const ingredientSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, unique: true }
}, { timestamps: true });

export default mongoose.model('Ingredient', ingredientSchema);
