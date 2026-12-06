import { TEMPLATE_SPLIT } from "../data/templates";

function TemplatePicker({ disabled, onGunakanTemplate, onTutup }) {
  return (
    <section className="templates-section" aria-label="Template split latihan">
      <div className="section-heading-row">
        <div>
          <h2 className="section-heading">Template split latihan</h2>
          <p className="section-hint">
            Pilih susunan latihan yang siap digunakan. Beban awal diatur ke 0 kg
            agar Anda dapat mengisinya sesuai kemampuan sendiri.
          </p>
        </div>

        {onTutup && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onTutup}
            disabled={disabled}
          >
            Tutup
          </button>
        )}
      </div>

      <div className="template-list">
        {TEMPLATE_SPLIT.map((template) => (
          <div key={template.id} className="template-row">
            <div className="template-info">
              <div className="template-name-row">
                <h3 className="template-name">{template.nama}</h3>
                <span className="sidebar-meta">
                  {template.exercises.length} gerakan
                </span>
              </div>
              <p className="template-exercises">
                {template.fokus}:{" "}
                {template.exercises.map((item) => item.nama).join(", ")}
              </p>
            </div>

            <button
              type="button"
              className="btn btn-secondary"
              disabled={disabled}
              onClick={() => onGunakanTemplate(template)}
            >
              Gunakan template
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

export default TemplatePicker;
