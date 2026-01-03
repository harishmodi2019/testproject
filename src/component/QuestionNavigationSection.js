import { Row, Col } from "react-bootstrap";

function QuestionNavigationSection({
  qno,
  questionNavigationfun,
  section,
  full_name,
  test_type,
  subject,
  testType,
  AnsweredCount,
  NotAnsweredCount,
  MarkedCount,
  MarkedAnsweredCount,
  NotVisitedCount,
  FirstLetter,
  SubjectName,
  theArray,
  BlurAnswerValue,
}) {
  const Blurfun = (e) => {
    BlurAnswerValue(e.target.getAttribute("data_status"));
    
  };

  //       console.log(`
  // test_type, ${test_type},
  // BlurAnswerValue, ${BlurAnswerValue},
  // section, ${section},
  // qno ${qno},
  // full_name, ${full_name},
  // subject, ${subject},
  // testType, ${testType},
  // AnsweredCount, ${AnsweredCount},
  // NotAnsweredCount, ${NotAnsweredCount},
  // MarkedCount,  ${MarkedCount},
  // MarkedAnsweredCount, ${MarkedAnsweredCount},
  // NotVisitedCount, ${NotVisitedCount},
  // FirstLetter, ${FirstLetter},
  // SubjectName, ${SubjectName},
  // theArray, ${theArray},
  // `)

  // 
  // 

  return (
    <>
      <Row className="profilename">
        <Col className="studentName">
          <span className="picon">{FirstLetter}</span>
          <span className="pname">{full_name}</span>
        </Col>
      </Row>

      <Row className="profileheight">
        <Col className="profile">
          <li className="answer">
            <span className="answer-count">{AnsweredCount}</span>Answered
          </li>
          <li className="not-answer">
            <span className="not-answer-count">{NotAnsweredCount}</span>Not
            Answered
          </li>
          <li className="not-visite">
            <span className="not-visite-count">{NotVisitedCount}</span>Not
            visited
          </li>
          <li className="mark">
            <span className="mark-count">{MarkedCount}</span>Marked for Review
          </li>
          <li className="not-markvisite">
            <span className="markandreview">
              {MarkedAnsweredCount}
              <span className="correct-option">✔</span>
            </span>
            Answered & Marked for Review
          </li>
        </Col>
      </Row>

      <Row className="sectionheight">
        <Col className="subject-plate">
          <span className="subject-section">SECTION {section} </span>
          <span className="subject-name">
            {testType == "full"
              ? "Full Test"
              : section == 1
              ? "(Math | Reasoning)"
              : section == 2
              ? "(English | GK)"
              : "(Computer Knowledge)"}
          </span>
        </Col>
      </Row>

      <Row className="q-plate">
        <Col>
          {qno && testType == "full"
            ? qno.map((item) => (
                <div key={item}>
                  {console.log("item: ", item)}
                  <button
                    className={
                      "onedigit" +
                      item.answered_ques +
                      theArray
                        .filter((svq) => svq.item_no == item.qid)
                        .map((tt) =>
                          tt == item.qid
                            ? "1st onedigit" + tt.Type
                            : "2nd onedigit" + tt.Type
                        )
                    }
                    value={item.qid}
                    id={item.answer == "" ? "0" : item.answer}
                    data_status={
                      item.answered_ques +
                      theArray
                        .filter((svq) => svq.item_no == item.qid)
                        .map((tt) => (tt == item.qid ? tt.Type : "," + tt.Type))
                    }
                    onClick={questionNavigationfun}
                    onBlur={Blurfun}
                    key={item.qid}
                  >
                    {item.question_id}
                  </button>
                </div>
              ))
            : qno
                .filter((pid) => pid.section == subject)
                .map((item) => (
                  <div>
                    {/*console.log("item", item)*/}
                    <button
                      className={
                        "onedigit" +
                        item.answered_ques +
                        theArray
                          .filter((svq) => svq.item_no == item.qid)
                          .map((tt) =>
                            tt == item.qid
                              ? "1st onedigit" + tt.Type
                              : "2nd onedigit" + tt.Type
                          )
                      }
                      value={item.qid}
                      id={item.answer == "" ? "0" : item.answer}
                      data_status={
                        item.answered_ques +
                        theArray
                          .filter((svq) => svq.item_no == item.qid)
                          .map((tt) =>
                            tt == item.qid ? tt.Type : "," + tt.Type
                          )
                      }
                      onClick={questionNavigationfun}
                      onBlur={Blurfun}
                      key={item.qid}
                    >
                      {item.question_id}
                    </button>
                  </div>
                ))}
        </Col>
      </Row>
    </>
  );
}
export default QuestionNavigationSection;
