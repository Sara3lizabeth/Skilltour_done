import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export const generatePDF = async (elementId: string, filename: string) => {
  const element = document.getElementById(elementId);
  if (!element) return;

  try {
    // Wait for fonts to load
    await document.fonts.ready;
    
    // Check if there are any images in the element and wait for them to load
    const images = element.getElementsByTagName('img');
    const imagePromises = Array.from(images).map(img => {
      if (img.complete) return Promise.resolve();
      return new Promise(resolve => {
        img.onload = resolve;
        img.onerror = resolve;
      });
    });
    await Promise.all(imagePromises);

    const canvas = await html2canvas(element, {
      scale: 3, // High quality
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      onclone: (clonedDoc) => {
        // html2canvas fails on oklch, oklab, and light-dark colors.
        // Instead of removing style tags, we replace the functions with hex values.
        const styleTags = clonedDoc.getElementsByTagName('style');
        
        // Regex to match modern color functions: oklch(), oklab(), light-dark()
        // We use a more robust regex that handles nested parentheses roughly or just matches until the closing paren.
        const colorRegex = /(oklch|oklab|light-dark)\s*\([^)]+\)/gi;

        for (let i = 0; i < styleTags.length; i++) {
          const style = styleTags[i];
          if (colorRegex.test(style.innerHTML)) {
            style.innerHTML = style.innerHTML.replace(colorRegex, (match) => {
               // Map common tailwind colors if possible, otherwise fallback to #000000 or #ffffff
               if (match.includes('light-dark')) return '#000000';
               if (match.toLowerCase().includes('0%')) return '#ffffff'; // likely white
               return '#000000'; 
            });
          }
        }

        // We also need to process inline styles
        const allElements = clonedDoc.getElementsByTagName('*');
        for (let i = 0; i < allElements.length; i++) {
          const el = allElements[i] as HTMLElement;
          if (el.getAttribute('style')) {
            const currentStyle = el.getAttribute('style') || '';
            if (colorRegex.test(currentStyle)) {
              el.setAttribute('style', currentStyle.replace(colorRegex, '#000000'));
            }
          }
        }

        // Ensure QR code is fully visible
        const qrContainer = clonedDoc.querySelector('.qrcode-container');
        if (qrContainer) {
          (qrContainer as HTMLElement).style.display = 'block';
        }
      }
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'px',
      format: [canvas.width, canvas.height]
    });

    pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
    pdf.save(`${filename}.pdf`);
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
};
