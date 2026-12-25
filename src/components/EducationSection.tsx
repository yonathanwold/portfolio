import { EDUCATION } from '../data/portfolio';

export function EducationSection() {
  return (
    <section id="education" className="education" aria-label="Education">
      <div className="education__inner">
        <div className="education__bar">
          <h2 className="education__label">Education</h2>
          <span className="education__meta">{EDUCATION.college}</span>
        </div>

        <div className="education__grid">
          <div className="education__primary">
            <h3 className="edu-school">{EDUCATION.school}</h3>
            <p className="edu-degree">{EDUCATION.degree}</p>
            <p className="edu-location">{EDUCATION.location}</p>

            <div className="edu-courses">
              <h4 className="edu-sublabel">Relevant coursework</h4>
              <ul className="edu-course-list">
                {EDUCATION.coursework.map((course) => (
                  <li key={course}>{course}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="edu-ledger-col">
            <div className="edu-ledger">
              <div className="edu-row">
                <span className="edu-k">Expected graduation</span>
                <span className="edu-v mono">{EDUCATION.expected}</span>
              </div>
              <div className="edu-row">
                <span className="edu-k">GPA</span>
                <span className="edu-v mono">{EDUCATION.gpa}</span>
              </div>
              <div className="edu-row">
                <span className="edu-k">Honors</span>
                <span className="edu-v">{EDUCATION.honors}</span>
              </div>
              <div className="edu-row">
                <span className="edu-k">Research</span>
                <span className="edu-v">{EDUCATION.research}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
