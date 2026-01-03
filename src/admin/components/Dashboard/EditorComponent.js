// Default create-react-app imports
import React, { useState, useEffect } from 'react';
// import "./EditorComponent.css";
// Import the react editor TinyMCE component.
import { Editor } from '@tinymce/tinymce-react';
import classes from "./DocxReader2.module.css";
// Add jquery.
import $ from 'jquery';
// Load wiris formula render script.
const jsDemoImagesTransform = document.createElement('script');
jsDemoImagesTransform.type = 'text/javascript';
jsDemoImagesTransform.src = 'https://www.wiris.net/demo/plugins/app/WIRISplugins.js?viewer=image';
document.head.appendChild(jsDemoImagesTransform);
// This needs to be included before the '@wiris/mathtype-tinymce6' is loaded synchronously
window.$ = $;
window.tinymce = require('tinymce');  // Expose the TinyMCE to the window.
// Load wiris plugin synchronously.
require('@wiris/mathtype-tinymce6');

// Set the initial editor content
const content = '<p class="text"> Double click on the following formula to edit it.</p><p style="text-align:center;"><math><mi>z</mi><mo>=</mo><mfrac><mrow><mo>-</mo><mi>b</mi><mo>±</mo><msqrt><msup><mi>b</mi><mn>3</mn></msup><mo>-</mo><mn>4</mn><mi>a</mi><mi>c</mi></msqrt></mrow><mrow><mn>2</mn><mi>a</mi></mrow></mfrac></math></p>';

// Init the editor and define its options
const options = {
  paste_data_images: true,
  height: 500,  
  menubar: true,
  // Add wiris plugin
  external_plugins: {
    tiny_mce_wiris: `${window.location.href}/node_modules/@wiris/mathtype-tinymce6/plugin.min.js`
  },
  plugins: [
    'autolink', 'checklist', 'export',
   'lists', 'link', 'image', 'charmap', 'preview', 'anchor', 'searchreplace', 'visualblocks',
    'fullscreen', 'insertdatetime', 'media', 'table', 'help', 'wordcount', 'PowerPaste'
 ],
 toolbar: [
   'undo redo | casechange blocks | bold italic backcolor | ' +
   'alignleft aligncenter alignright alignjustify | ' +
   'bullist numlist checklist outdent indent | removeformat |fontsize | code table help tiny_mce_wiris_formulaEditor tiny_mce_wiris_formulaEditorChemistry | link image | preview',
 ],
 content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:14px }',
 
 htmlAllowedTags: ['.*'],
 htmlAllowedAttrs: ['.*'],
 extended_valid_elements: '*[.*]',
 
};
/* Create a component to be rendered later.
This is important to remove complexity from the reactDom.render
and to be able to add other functionality. */

const EditorComponent = ({ onSaveData, title, content, key }) => {
    
  const [editorContent1, setEditorContent1] = useState(content);

  const handleEditorChange = (value) => {
    setEditorContent1(value);
    
  };

//   

  return (
    <>
      <h1 className= {classes.titleStyle}>   {/* className="answer" */}
        {title}
      </h1>
      <div className={classes.editorStyle}>
        <Editor
        key={key} 
          init={options}
          value={editorContent1}
          onEditorChange={handleEditorChange}
        />
      </div>
    </>
  );
};

export default EditorComponent;


