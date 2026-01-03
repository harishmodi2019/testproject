// Default create-react-app imports
import React, { useState } from 'react';
// import "./EditorComponent.css";
// Import the react editor TinyMCE component.
import { Editor } from '@tinymce/tinymce-react';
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
  height: 500,
  menubar: true,
  // Add wiris plugin
  external_plugins: {
    tiny_mce_wiris: `${window.location.href}/node_modules/@wiris/mathtype-tinymce6/plugin.min.js`
  },
  plugins: [
    'autolink', 'checklist', 'export',
   'lists', 'link', 'image', 'charmap', 'preview', 'anchor', 'searchreplace', 'visualblocks',
    'fullscreen', 'insertdatetime', 'media', 'table', 'help', 'wordcount'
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

const TinyMCE = ({ onSaveData, title, content }) => {
  const [editorContent1, setEditorContent1] = useState(content);



  const handleEditorChange = (value) => {
    setEditorContent1(value);
  };

  const editorStyle = {
    width: '100%',
    height: '524px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    backgroundColor: '#f5f5f5',
    color: '#333',
    padding: '10px',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
    transition: 'background-color 0.3s ease-in-out',
    outline: 'none',
  };

  const titleStyle = {
    fontSize: '24px',
    fontWeight: 'bold',
    marginBottom: '16px',
    color: '#333',
  };

  

  return (
    <>
      <h1 className="answer" style={titleStyle}>
        {title}
      </h1>
      <div style={editorStyle}>
        <Editor
          init={options}
          value={editorContent1}
          onEditorChange={handleEditorChange}
        />
      </div>
    </>
  );
};

export default TinyMCE;