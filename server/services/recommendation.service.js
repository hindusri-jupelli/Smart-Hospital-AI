/*
  Basic symptom -> specialization recommendation logic.
  This is not a real AI model; it's a simple keyword mapping.
*/

const map = [
  { keywords: ['fever','cough','cold','headache','sore throat'], specialization: 'General Physician' },
  { keywords: ['heart','cardio','chest pain','hypertension','cardiology'], specialization: 'Cardiologist' },
  { keywords: ['brain','neuro','headache','migraine','seizure'], specialization: 'Neurologist' },
  { keywords: ['skin','rash','acne','dermatology'], specialization: 'Dermatologist' },
  { keywords: ['bone','joint','orthopedic','fracture','back pain'], specialization: 'Orthopedist' },
  { keywords: ['child','pediatric','kid','baby'], specialization: 'Pediatrician' },
  // fallback
];

exports.recommend = (symptoms) => {
  if (!symptoms || typeof symptoms !== 'string') {
    return null;
  }
  const text = symptoms.toLowerCase();
  for (let item of map) {
    for (let kw of item.keywords) {
      if (text.includes(kw)) {
        return item.specialization;
      }
    }
  }
  // default
  return 'General Physician';
};
