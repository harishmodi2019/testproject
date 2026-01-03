

import React, { useState } from "react";
import PizZip from "pizzip";
import { DOMParser } from "@xmldom/xmldom";
/**
 * Converts a string into an XML Document.
 * Removes the Byte Order Mark (BOM) if present before parsing.
 * 
 * @param {string} str - The string to be converted into XML.
 * @returns {Document} Parsed XML document.
 */
function str2xml(str) {
  if (str.charCodeAt(0) === 65279) {
    // BOM sequence
    str = str.substr(1);
  }
  return new DOMParser().parseFromString(str, "text/xml");
}

// Get paragraphs as javascript array
function processParagraphs(content) {
  const zip = new PizZip(content);
  const xml = str2xml(zip.files["word/document.xml"].asText());
  const paragraphsXml = xml.getElementsByTagName("w:p");

  let englishquestions = [];
  let englishoptionA = [];
  let englishoptionB = [];
  let englishoptionC = [];
  let englishoptionD = [];
  let hindiquestions = [];
  let HindioptionA = [];
  let HindioptionB = [];
  let HindioptionC = [];
  let HindioptionD = [];
  let answer = [];
  let section = [];
  let solutions = [];
  let hindisolutions = [];

  let isEnglishQuestion = false;
  let isEnglishOptionA = false;
  let isEnglishOptionB = false;
  let isEnglishOptionC = false;
  let isEnglishOptionD = false;
  let isHindiQuestion = false;
  let isHindiOptionA = false;
  let isHindiOptionB = false;
  let isHindiOptionC = false;
  let isHindiOptionD = false;
  let isAnswer = false;
  let isSection = false;
  let isSolution = false;
  let isHindiSolution = false;

  for (let i = 0, len = paragraphsXml.length; i < len; i++) {
    const fullText = paragraphsXml[i].textContent.trim();

    if (fullText.startsWith("[E]")) {
      isEnglishQuestion = true;
      isEnglishOptionA = false;
      isEnglishOptionB = false;
      isEnglishOptionC = false;
      isEnglishOptionD = false;
      isHindiQuestion = false;
      isHindiOptionA = false;
      isHindiOptionB = false;
      isHindiOptionC = false;
      isHindiOptionD = false;
      isAnswer = false;
      isSection = false;
      isSolution = false;
      isHindiSolution = false;
      englishquestions.push(fullText.replace("[E]", "").trim());
    } else if (fullText.startsWith("(#a)")) {
      isEnglishQuestion = false;
      isEnglishOptionA = true;
      isEnglishOptionB = false;
      isEnglishOptionC = false;
      isEnglishOptionD = false;
      isHindiQuestion = false;
      isHindiOptionA = false;
      isHindiOptionB = false;
      isHindiOptionC = false;
      isHindiOptionD = false;
      isAnswer = false;
      isSection = false;
      isSolution = false;
      isHindiSolution = false;
      englishoptionA.push(fullText.replace("(#a)", "").trim());
    } else if (fullText.startsWith("(#b)")) {
      isEnglishQuestion = false;
      isEnglishOptionA = false;
      isEnglishOptionB = true;
      isEnglishOptionC = false;
      isEnglishOptionD = false;
      isHindiQuestion = false;
      isHindiOptionA = false;
      isHindiOptionB = false;
      isHindiOptionC = false;
      isHindiOptionD = false;
      isAnswer = false;
      isSection = false;
      isSolution = false;
      isHindiSolution = false;
      englishoptionB.push(fullText.replace("(#b)", "").trim());
    } else if (fullText.startsWith("(#c)")) {
      isEnglishQuestion = false;
      isEnglishOptionA = false;
      isEnglishOptionB = false;
      isEnglishOptionC = true;
      isEnglishOptionD = false;
      isHindiQuestion = false;
      isHindiOptionA = false;
      isHindiOptionB = false;
      isHindiOptionC = false;
      isHindiOptionD = false;
      isAnswer = false;
      isSection = false;
      isSolution = false;
      isHindiSolution = false;
      englishoptionC.push(fullText.replace("(#c)", "").trim());
    } else if (fullText.startsWith("(#d)")) {
      isEnglishQuestion = false;
      isEnglishOptionA = false;
      isEnglishOptionB = false;
      isEnglishOptionC = false;
      isEnglishOptionD = true;
      isHindiQuestion = false;
      isHindiOptionA = false;
      isHindiOptionB = false;
      isHindiOptionC = false;
      isHindiOptionD = false;
      isAnswer = false;
      isSection = false;
      isSolution = false;
      isHindiSolution = false;
      englishoptionD.push(fullText.replace("(#d)", "").trim());
    } else if (fullText.startsWith("(#d)")) {
      isEnglishQuestion = false;
      isEnglishOptionA = false;
      isEnglishOptionB = false;
      isEnglishOptionC = false;
      isEnglishOptionD = true;
      isHindiQuestion = false;
      isHindiOptionA = false;
      isHindiOptionB = false;
      isHindiOptionC = false;
      isHindiOptionD = false;
      isAnswer = false;
      isSection = false;
      isSolution = false;
      isHindiSolution = false;
      hindiquestions.push(fullText.replace("(#d)", "").trim());
    } else if (fullText.startsWith("[H]")) {
      isEnglishQuestion = false;
      isEnglishOptionA = false;
      isEnglishOptionB = false;
      isEnglishOptionC = false;
      isEnglishOptionD = false;
      isHindiQuestion = true;
      isHindiOptionA = false;
      isHindiOptionB = false;
      isHindiOptionC = false;
      isHindiOptionD = false;
      isAnswer = false;
      isSection = false;
      isSolution = false;
      isHindiSolution = false;
      HindioptionA.push(fullText.replace("[H]", "").trim());
    } else if (fullText.startsWith("(ha)")) {
      isEnglishQuestion = false;
      isEnglishOptionA = false;
      isEnglishOptionB = false;
      isEnglishOptionC = false;
      isEnglishOptionD = false;
      isHindiQuestion = false;
      isHindiOptionA = true;
      isHindiOptionB = false;
      isHindiOptionC = false;
      isHindiOptionD = false;
      isAnswer = false;
      isSection = false;
      isSolution = false;
      isHindiSolution = false;
      HindioptionB.push(fullText.replace("(ha)", "").trim());
    } else if (fullText.startsWith("(hb)")) {
      isEnglishQuestion = false;
      isEnglishOptionA = false;
      isEnglishOptionB = false;
      isEnglishOptionC = false;
      isEnglishOptionD = false;
      isHindiQuestion = false;
      isHindiOptionA = false;
      isHindiOptionB = true;
      isHindiOptionC = false;
      isHindiOptionD = false;
      isAnswer = false;
      isSection = false;
      isSolution = false;
      isHindiSolution = false;
      HindioptionC.push(fullText.replace("(hb)", "").trim());
    } else if (fullText.startsWith("(hc)")) {
      isEnglishQuestion = false;
      isEnglishOptionA = false;
      isEnglishOptionB = false;
      isEnglishOptionC = false;
      isEnglishOptionD = false;
      isHindiQuestion = false;
      isHindiOptionA = false;
      isHindiOptionB = false;
      isHindiOptionC = true;
      isHindiOptionD = false;
      isAnswer = false;
      isSection = false;
      isSolution = false;
      isHindiSolution = false;
      HindioptionD.push(fullText.replace("(hc)", "").trim());
    } else if (fullText.startsWith("[ans]")) {
      isEnglishQuestion = false;
      isEnglishOptionA = false;
      isEnglishOptionB = false;
      isEnglishOptionC = false;
      isEnglishOptionD = false;
      isHindiQuestion = false;
      isHindiOptionA = false;
      isHindiOptionB = false;
      isHindiOptionC = false;
      isHindiOptionD = false;
      isAnswer = true;
      isSection = false;
      isSolution = false;
      isHindiSolution = false;
      answer.push(fullText.replace("[ans]", "").trim());
    } else if (fullText.startsWith("[section]")) {
      isEnglishQuestion = false;
      isEnglishOptionA = false;
      isEnglishOptionB = false;
      isEnglishOptionC = false;
      isEnglishOptionD = false;
      isHindiQuestion = false;
      isHindiOptionA = false;
      isHindiOptionB = false;
      isHindiOptionC = false;
      isHindiOptionD = false;
      isAnswer = false;
      isSection = true;
      isSolution = false;
      isHindiSolution = false;
      section.push(fullText.replace("[section]", "").trim());
    } else if (fullText.startsWith("[Sol]")) {
      isEnglishQuestion = false;
      isEnglishOptionA = false;
      isEnglishOptionB = false;
      isEnglishOptionC = false;
      isEnglishOptionD = false;
      isHindiQuestion = false;
      isHindiOptionA = false;
      isHindiOptionB = false;
      isHindiOptionC = false;
      isHindiOptionD = false;
      isAnswer = false;
      isSection = false;
      isSolution = true;
      isHindiSolution = false;
      solutions.push(fullText.replace("[Sol]", "").trim());
    } else if (fullText.startsWith("[HSol]")) {
      isEnglishQuestion = false;
      isEnglishOptionA = false;
      isEnglishOptionB = false;
      isEnglishOptionC = false;
      isEnglishOptionD = false;
      isHindiQuestion = false;
      isHindiOptionA = false;
      isHindiOptionB = false;
      isHindiOptionC = false;
      isHindiOptionD = false;
      isAnswer = false;
      isSection = false;
      isSolution = false;
      isHindiSolution = true;
      hindisolutions.push(fullText.replace("[HSol]", "").trim());
    }
  }

  return { englishquestions, englishoptionA, englishoptionB, englishoptionC, englishoptionD, hindiquestions, HindioptionA, HindioptionB, HindioptionC, HindioptionD, answer, section, solutions, hindisolutions };
}
/**
 * DocxReader component for processing and managing document data.
 * 
 * @param {Object} props - Component props.
 * @param {Function} props.onProcessedData - Callback function to handle processed data.
 * 
 * @returns {JSX.Element} The rendered DocxReader component.
 */
const DocxReader = ({ onProcessedData }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [questions, setQuestions] = useState([]);
  const [optionsA, setOptionsA] = useState([]);
  const [optionsB, setOptionsB] = useState([]);
  const [optionsC, setOptionsC] = useState([]);
  const [optionsD, setOptionsD] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [sections, setSections] = useState([]);
  const [solutions, setSolutions] = useState([]);
  const [hindiQuestions, setHindiQuestions] = useState([]);
  const [hindiOptionsA, setHindiOptionsA] = useState([]);
  const [hindiOptionsB, setHindiOptionsB] = useState([]);
  const [hindiOptionsC, setHindiOptionsC] = useState([]);
  const [hindiOptionsD, setHindiOptionsD] = useState([]);
  const [hindiSolutions, setHindiSolutions] = useState([]);
/**
 * Handles the file upload event.
 * Reads the selected file using FileReader.
 *
 * @param {Event} event - The file input change event.
 */
  const onFileUpload = (event) => {
    const reader = new FileReader();
    let file = event.target.files[0];

    reader.onload = (e) => {
      const content = e.target.result;
      const processedData = processParagraphs(content);

      const {
        englishquestions,
        englishoptionA,
        englishoptionB,
        englishoptionC,
        englishoptionD,
        hindiquestions,
        HindioptionA,
        HindioptionB,
        HindioptionC,
        HindioptionD,
        answer,
        section,
        // skipcq: JS-0123
        solutions,
        hindisolutions,
      } = processParagraphs(content);

      // Set the appropriate state variables based on the extracted data
      setQuestions(englishquestions);
      setOptionsA(englishoptionA);
      setOptionsB(englishoptionB);
      setOptionsC(englishoptionC);
      setOptionsD(englishoptionD);
      setHindiQuestions(hindiquestions);
      setHindiOptionsA(HindioptionA);
      setHindiOptionsB(HindioptionB);
      setHindiOptionsC(HindioptionC);
      setHindiOptionsD(HindioptionD);
      setAnswers(answer);
      setSections(section);
      setSolutions(solutions);
      setHindiSolutions(hindisolutions);

      setCurrentStep(1); // Start from the first question


      // Call the callback with the processed data
      onProcessedData(processedData);
    };

    reader.onerror = (err) => console.error(err);

    reader.readAsBinaryString(file);
  };

  //};

  /* reader.onerror = (err) => console.error(err);

  reader.readAsBinaryString(file);
}; */

  const onNextStep = () => {
    setCurrentStep((prevStep) => prevStep + 1); 
  };

  return (
    <div>
      <input type="file" onChange={onFileUpload} name="docx-reader" />
      {currentStep <= questions.length && (
        <div>
          <h3>Question {currentStep}:</h3>
          <p>{questions[currentStep - 1]}</p>
        </div>
      )}
      {currentStep <= optionsA.length && (
        <div>
          <h3>Options A {currentStep}:</h3>
          <p>{optionsA[currentStep - 1]}</p>
        </div>
      )}
      {currentStep <= optionsB.length && (
        <div>
          <h3>Options B {currentStep}:</h3>
          <p>{optionsB[currentStep - 1]}</p>
        </div>
      )}
      {currentStep <= optionsC.length && (
        <div>
          <h3>Options C {currentStep}:</h3>
          <p>{optionsC[currentStep - 1]}</p>
        </div>
      )}
      {currentStep <= optionsD.length && (
        <div>
          <h3>Options D {currentStep}:</h3>
          <p>{optionsD[currentStep - 1]}</p>
        </div>
      )}
      {currentStep <= answers.length && (
        <div>
          <h3>Answer {currentStep}:</h3>
          <p>{answers[currentStep - 1]}</p>
        </div>
      )}
      {currentStep <= sections.length && (
        <div>
          <h3>Section {currentStep}:</h3>
          <p>{sections[currentStep - 1]}</p>
        </div>
      )}
      {currentStep <= solutions.length && (
        <div>
          <h3>Solution {currentStep}:</h3>
          <p>{solutions[currentStep - 1]}</p>
        </div>
      )}
      {currentStep <= hindiQuestions.length && (
        <div>
          <h3>Hindi Question {currentStep}:</h3>
          <p>{hindiQuestions[currentStep - 1]}</p>
        </div>
      )}
      {currentStep <= hindiOptionsA.length && (
        <div>
          <h3>Hindi Options A {currentStep}:</h3>
          <p>{hindiOptionsA[currentStep - 1]}</p>
        </div>
      )}
      {currentStep <= hindiOptionsB.length && (
        <div>
          <h3>Hindi Options B {currentStep}:</h3>
          <p>{hindiOptionsB[currentStep - 1]}</p>
        </div>
      )}
      {currentStep <= hindiOptionsC.length && (
        <div>
          <h3>Hindi Options C {currentStep}:</h3>
          <p>{hindiOptionsC[currentStep - 1]}</p>
        </div> 
      )}
      {currentStep <= hindiOptionsD.length && (
        <div>
          <h3>Hindi Options D {currentStep}:</h3>
          <p>{hindiOptionsD[currentStep - 1]}</p>
        </div>
      )}
      {currentStep <= hindiSolutions.length && (
        <div>
          <h3>Hindi Solution {currentStep}:</h3>
          <p>{hindiSolutions[currentStep - 1]}</p>
        </div>
      )}
      {currentStep < Math.max(questions.length, optionsA.length, optionsB.length, optionsC.length, optionsD.length, answers.length, sections.length, solutions.length, hindiQuestions.length, hindiOptionsA.length, hindiOptionsB.length, hindiOptionsC.length, hindiOptionsD.length, hindiSolutions.length) ? (
        <button onClick={onNextStep}>Next</button>
      ) : null}
    </div>
  );
};

export default DocxReader;
