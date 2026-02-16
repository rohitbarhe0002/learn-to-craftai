import {
  LocalFireDepartment,
  Psychology,
  AcUnit,
  Restaurant,
  Healing,
  FitnessCenter,
  Visibility,
  Favorite,
  ChildCare,
  Face,
} from '../../icons';

export const HEALTH_TOPICS = [
  { id: 'fever', name: 'Fever & Infection', description: 'Flu, viral, bacterial', icon: LocalFireDepartment },
  { id: 'headache', name: 'Headache', description: 'Migraine, tension', icon: Psychology },
  { id: 'cold', name: 'Cold & Cough', description: 'Seasonal, allergies', icon: AcUnit },
  { id: 'digestive', name: 'Digestive Issues', description: 'Stomach, bowel', icon: Restaurant },
  { id: 'skin', name: 'Skin Problems', description: 'Rash, allergies', icon: Face },
  { id: 'mental', name: 'Mental Health', description: 'Anxiety, stress', icon: Psychology },
  { id: 'pain', name: 'Body Pain', description: 'Joints, muscles', icon: Healing },
  { id: 'fitness', name: 'Fitness & Nutrition', description: 'Diet, exercise', icon: FitnessCenter },
  { id: 'eye', name: 'Eye Care', description: 'Vision, strain', icon: Visibility },
  { id: 'heart', name: 'Heart Health', description: 'Blood pressure', icon: Favorite },
  { id: 'child', name: 'Child Health', description: 'Pediatric care', icon: ChildCare },
];
