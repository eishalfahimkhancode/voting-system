const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Candidate name is required'],
    trim: true
  },
  partyName: {
    type: String,
    required: [true, 'Party name is required'],
    trim: true
  },
  electionSymbol: {
    type: String,
    required: [true, 'Election symbol is required'],
    trim: true
  },
  image: {
    type: String,
    default: ''
  },
  partyImage: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  constituency: {
    type: String,
    default: 'Karachi - General'
  },
  voteCount: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  partyColor: {
    type: String,
    default: '#10b981'
  }
}, { timestamps: true });

module.exports = mongoose.model('Candidate', candidateSchema);
