import { Box } from '@mui/material';
import { AIResponseSection } from './ReportAnalyzerPage.styles';
import { markdownToHTML } from '../../utils/markdown';

export function parseAIResponse(text) {
  if (!text) return { type: 'simple', content: '' };
  
  const numberedPattern = /^\d+\.\s+\*\*[^*]+\*\*/m;
  const hasSections = numberedPattern.test(text);
  
  if (!hasSections) {
    return { type: 'simple', content: text };
  }
  
  const lines = text.split('\n');
  const sections = [];
  let introLines = [];
  let currentSection = null;
  let inIntro = true;
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    
    const sectionMatch = trimmed.match(/^(\d+)\.\s+\*\*([^*]+)\*\*:?\s*(.*)/);
    
    if (sectionMatch) {
      inIntro = false;
      if (currentSection) {
        sections.push(currentSection);
      }
      currentSection = {
        number: sectionMatch[1],
        title: sectionMatch[2].replace(/[*:]+$/, '').trim(),
        content: sectionMatch[3] ? [sectionMatch[3].trim()] : [],
      };
    } else if (currentSection) {
      currentSection.content.push(trimmed);
    } else if (inIntro) {
      introLines.push(trimmed);
    }
  }
  
  if (currentSection) {
    sections.push(currentSection);
  }
  
  let disclaimer = '';
  const lastSection = sections[sections.length - 1];
  if (sections.length > 0) {
    const allText = lastSection.content.join(' ');
    if (allText.toLowerCase().includes('disclaimer') || 
        allText.toLowerCase().includes('consult') ||
        allText.toLowerCase().includes('doctor') ||
        allText.toLowerCase().includes('कृपया')) {
      if (allText.length > 50 && !lastSection.title.toLowerCase().includes('disclaimer')) {
        const contentLines = lastSection.content;
        for (let i = contentLines.length - 1; i >= 0; i--) {
          if (contentLines[i].toLowerCase().includes('disclaimer') ||
              contentLines[i].toLowerCase().includes('consult') ||
              contentLines[i].toLowerCase().includes('कृपया')) {
            disclaimer = contentLines.slice(i).join(' ');
            lastSection.content = contentLines.slice(0, i);
            break;
          }
        }
      }
    }
  }
  
  const introText = introLines.join('\n');
  
  return {
    type: 'structured',
    intro: introText,
    sections,
    disclaimer,
  };
}

export function renderAIResponse(text) {
  const parsed = parseAIResponse(text);
  
  if (parsed.type === 'simple') {
    return (
      <Box 
        sx={{ fontSize: '0.95rem', lineHeight: 1.7 }}
        dangerouslySetInnerHTML={{ __html: markdownToHTML(parsed.content) }} 
      />
    );
  }
  
  return (
    <AIResponseSection>
      {parsed.intro && (
        <Box 
          className="response-intro"
          dangerouslySetInnerHTML={{ __html: markdownToHTML(parsed.intro) }}
        />
      )}
      
      {parsed.sections.map((section, idx) => (
        <Box key={idx} className="response-section">
          <Box className="section-title">
            <Box className="section-number">{section.number}</Box>
            <span>{section.title}</span>
          </Box>
          <Box 
            className="section-content"
            dangerouslySetInnerHTML={{ 
              __html: markdownToHTML(section.content.join(' '))
            }}
          />
        </Box>
      ))}
      
      {parsed.disclaimer && (
        <Box className="disclaimer">
          {parsed.disclaimer}
        </Box>
      )}
    </AIResponseSection>
  );
}
