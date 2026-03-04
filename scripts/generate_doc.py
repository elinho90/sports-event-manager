import os
import re
try:
    from docx import Document
    from docx.shared import Pt, RGBColor
    from docx.enum.text import WD_ALIGN_PARAGRAPH
except ImportError:
    print("Error: python-docx is not installed.")
    print("Please install it running: pip install python-docx")
    exit(1)

def parse_markdown_to_docx(md_file_path, output_docx_path):
    document = Document()
    
    # Set default style
    style = document.styles['Normal']
    font = style.font
    font.name = 'Calibri'
    font.size = Pt(11)

    try:
        with open(md_file_path, 'r', encoding='utf-8') as f:
            lines = f.readlines()
    except FileNotFoundError:
        print(f"Error: File {md_file_path} not found.")
        return

    in_code_block = False
    code_content = []

    for line in lines:
        line = line.rstrip()
        
        # Code Block Handling
        if line.startswith('```'):
            if in_code_block:
                # End of code block
                p = document.add_paragraph()
                p.style = 'No Spacing'
                runner = p.add_run('\n'.join(code_content))
                runner.font.name = 'Courier New'
                runner.font.size = Pt(10)
                runner.font.color.rgb = RGBColor(50, 50, 50)
                # Add a border or background if possible, or just indentation
                p.paragraph_format.left_indent = Pt(20)
                
                code_content = []
                in_code_block = False
            else:
                # Start of code block
                in_code_block = True
            continue
        
        if in_code_block:
            code_content.append(line)
            continue

        # Headers
        if line.startswith('# '):
            document.add_heading(line[2:], level=1)
        elif line.startswith('## '):
            document.add_heading(line[3:], level=2)
        elif line.startswith('### '):
            document.add_heading(line[4:], level=3)
        elif line.startswith('#### '):
            document.add_heading(line[5:], level=4)
        
        # Lists
        elif line.strip().startswith('- ') or line.strip().startswith('* '):
            p = document.add_paragraph(line.strip()[2:], style='List Bullet')
        
        # Tables (Simple detection)
        elif line.strip().startswith('|'):
             # Very basic table handling or just skip/dump as text
             # For robust table handling, we'd need a real parser. 
             # Here we will just dump it as monospaced text for alignment
             p = document.add_paragraph()
             runner = p.add_run(line)
             runner.font.name = 'Courier New'
             runner.font.size = Pt(9)
        
        # Horizontal Rule
        elif line.strip() == '---':
            document.add_paragraph('_' * 50) # visual separator

        # Normal text
        elif line.strip():
            # Bold processing (simple ** match)
            p = document.add_paragraph()
            parts = re.split(r'(\*\*.*?\*\*)', line)
            for part in parts:
                if part.startswith('**') and part.endswith('**'):
                    run = p.add_run(part[2:-2])
                    run.font.bold = True
                else:
                    p.add_run(part)
        
    document.save(output_docx_path)
    print(f"Successfully created {output_docx_path}")

if __name__ == "__main__":
    SOURCE_FILE = "../PROJECT_DOCUMENTATION.md"
    OUTPUT_FILE = "../Sports_Event_Manager_Documentation.docx"
    
    # Resolve paths relative to script location
    script_dir = os.path.dirname(os.path.abspath(__file__))
    source_path = os.path.join(script_dir, SOURCE_FILE)
    output_path = os.path.join(script_dir, OUTPUT_FILE)
    
    print(f"Converting {source_path} to {output_path}...")
    parse_markdown_to_docx(source_path, output_path)
