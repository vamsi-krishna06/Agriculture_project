import knowledgeData from '@/data/knowledgeBase.json';
import { KnowledgeBaseEntry } from '../types';

export function findKnowledgeBaseMatch(crop: string, diseaseOrSymptoms: string): KnowledgeBaseEntry {
  const entries: KnowledgeBaseEntry[] = knowledgeData as KnowledgeBaseEntry[];
  
  const normalizedCrop = (crop || '').toLowerCase().trim();
  const normalizedText = (diseaseOrSymptoms || '').toLowerCase().trim();

  // 1. Exact or partial disease name match
  for (const entry of entries) {
    const issueLower = entry.issueName.toLowerCase();
    if (normalizedText && (issueLower.includes(normalizedText) || normalizedText.includes(issueLower))) {
      return entry;
    }
  }

  // 2. Keyword match (early blight, late blight, blast, yellowing)
  if (normalizedText.includes('early blight') || normalizedText.includes('blight') || normalizedText.includes('concentric')) {
    return entries.find(e => e.id === 'kb_tomato_early_blight') || entries[0];
  }
  if (normalizedText.includes('late blight') || normalizedText.includes('water soaked')) {
    return entries.find(e => e.id === 'kb_tomato_late_blight') || entries[0];
  }
  if (normalizedText.includes('blast') || normalizedText.includes('spindle')) {
    return entries.find(e => e.id === 'kb_rice_blast') || entries[2];
  }
  if (normalizedText.includes('yellow') || normalizedText.includes('nutrient') || normalizedText.includes('nitrogen')) {
    return entries.find(e => e.id === 'kb_nutrient_deficiency') || entries[3];
  }

  // 3. Match by crop fallback
  if (normalizedCrop.includes('tomato')) {
    return entries.find(e => e.crop === 'tomato') || entries[0];
  }
  if (normalizedCrop.includes('rice') || normalizedCrop.includes('paddy')) {
    return entries.find(e => e.crop === 'rice') || entries[2];
  }

  // Default to general nutrient deficiency fallback
  return entries.find(e => e.crop === 'general') || entries[0];
}
