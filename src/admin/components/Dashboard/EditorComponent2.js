import React from 'react';
import { Editor } from '@tinymce/tinymce-react';
import '@wiris/mathtype-tinymce6'; // Import the WIRIS MathType plugin
import 'tinymce/tinymce';
import classes from "./DocxReader2.module.css";


const QuestionOption = ({ label, option, images }) => {
    
  const editorOptions = {
    height: 500,
    menubar: true,
    plugins: [
      'autolink', 'checklist', 'export', 'lists', 'link', 'image', 'charmap', 'preview', 'anchor',
      'searchreplace', 'visualblocks', 'fullscreen', 'insertdatetime', 'media', 'table', 'help', 'wordcount'
    ],
    toolbar: [
      'undo redo | casechange blocks | bold italic backcolor | ' +
      'alignleft aligncenter alignright alignjustify | ' +
      'bullist numlist checklist outdent indent | removeformat |fontsize | code table help tiny_mce_wiris_formulaEditor tiny_mce_wiris_formulaEditorChemistry | link image | preview',
    ],
    content_style: 'body { font-family: Helvetica, Arial, sans-serif; font-size: 14px }',
    htmlAllowedTags: ['.*'],
    htmlAllowedAttrs: ['.*'],
    extended_valid_elements: '*[.*]',
  };

  const generateImageTag = (image) => {
    return `<img src="${image.imageUrl}" alt="Image" class="${classes.imageFile}" />`;
  };

  const getEditorContent = (option, images) => {
    let content = option;

    if (images && images.length > 0) {
      images.forEach((image, index) => {
        content += generateImageTag(image);
      });
    }

    return content;
  };

  const editorContent = getEditorContent(option, images);

  return (
    <div>
      <h2>{label}</h2>
      <Editor
        init={editorOptions}
        value={editorContent}
      />
    </div>
  );
};

export default QuestionOption;