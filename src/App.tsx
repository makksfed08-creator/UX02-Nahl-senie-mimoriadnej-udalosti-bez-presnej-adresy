import { useEffect, useState, type FormEvent } from "react";

type CategoryId = "fire" | "crime" | "health" | "other";

type Category = {
  id: CategoryId;
  label: string;
  icon: "flame" | "star" | "cross" | "warning";
};

const categories: Category[] = [
  { id: "fire", label: "Požiar", icon: "flame" },
  { id: "crime", label: "Kriminalita", icon: "star" },
  { id: "health", label: "Zdravotná pomoc", icon: "cross" },
  { id: "other", label: "Iná mimoriadna udalosť", icon: "warning" },
];

function CategoryIcon({ type, gpsAvailable }: { type: Category["icon"]; gpsAvailable: boolean }) {
  if (type === "flame") {
    return (
      <img
        className="category-icon category-icon-image"
        src={gpsAvailable ? "/assets/991ca.svg" : "/assets/5b9e5.svg"}
        alt=""
      />
    );
  }

  if (type === "star") {
    return (
      <span className="category-icon category-star" aria-hidden="true">
        ★
      </span>
    );
  }

  if (type === "cross") {
    return <span className="category-icon category-cross" aria-hidden="true" />;
  }

  return (
    <span className="category-icon category-warning" aria-hidden="true">
      <span>!</span>
    </span>
  );
}

function AppHeader({ gpsAvailable }: { gpsAvailable: boolean }) {
  return (
    <header className="app-header">
      <img
        className="header-shield"
        src={gpsAvailable ? "/assets/8c839.svg" : "/assets/f066e.svg"}
        alt=""
      />
      <h1>Nahlásenie mimoriadnej udalosti</h1>
    </header>
  );
}

function SuccessScreen({ onHome }: { onHome: () => void }) {
  return (
    <main className="success-screen">
      <div className="success-symbol" aria-hidden="true">
        ✓
      </div>
      <h2>Hlásenie bolo odoslané</h2>
      <p>Ďakujeme. Vaše hlásenie mimoriadnej udalosti bolo úspešne odoslané.</p>
      <button className="home-button" type="button" onClick={onHome}>
        Späť na domovskú obrazovku
      </button>
    </main>
  );
}

export default function App() {
  const [gpsAvailable, setGpsAvailable] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(null);
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() === "g" &&
        !(event.target instanceof HTMLInputElement) &&
        !(event.target instanceof HTMLTextAreaElement)
      ) {
        setGpsAvailable((current) => !current);
        setShowErrors(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const errors = {
    category: !selectedCategory,
    location: !gpsAvailable && !location.trim(),
    description: !description.trim(),
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setShowErrors(true);

    if (errors.category || errors.location || errors.description) {
      return;
    }

    setSubmitted(true);
  };

  const resetForm = () => {
    setSelectedCategory(null);
    setLocation("");
    setDescription("");
    setShowErrors(false);
    setSubmitted(false);
  };

  const toggleGps = () => {
    setGpsAvailable((current) => !current);
    setShowErrors(false);
  };

  return (
    <div className="app-shell">
      <AppHeader gpsAvailable={gpsAvailable} />
      {submitted ? (
        <SuccessScreen onHome={resetForm} />
      ) : (
        <main className="report-content">
          <p className="intro">Nahláste mimoriadnu udalosť, aj keď nepoznáte presnú adresu.</p>

          <form onSubmit={handleSubmit} noValidate>
            <fieldset
              className="category-fieldset"
              aria-describedby={showErrors && errors.category ? "category-error" : undefined}
            >
              <legend>Typ udalosti</legend>
              <div className="category-grid">
                {categories.map((category) => {
                  const selected = selectedCategory === category.id;
                  return (
                    <button
                      className={`category-option${selected ? " selected" : ""}`}
                      type="button"
                      key={category.id}
                      aria-pressed={selected}
                      onClick={() => setSelectedCategory(category.id)}
                    >
                      <CategoryIcon type={category.icon} gpsAvailable={gpsAvailable} />
                      <span>{category.label}</span>
                      <span className="radio-mark" aria-hidden="true">
                        {selected && <span />}
                      </span>
                    </button>
                  );
                })}
              </div>
              {showErrors && errors.category && (
                <p className="error-message" id="category-error">
                  Vyberte typ udalosti.
                </p>
              )}
            </fieldset>

            <button
              className={`gps-status${gpsAvailable ? "" : " unavailable"}`}
              type="button"
              onClick={toggleGps}
              aria-label={
                gpsAvailable
                  ? "GPS je dostupné. Prepnúť na nedostupné GPS."
                  : "GPS nie je dostupné. Prepnúť na dostupné GPS."
              }
            >
              GPS - {gpsAvailable ? "dostupné" : "nie je dostupné"}
            </button>

            {!gpsAvailable && (
              <div className="location-group">
                <label className="sr-only" htmlFor="location">
                  Približné miesto udalosti
                </label>
                <input
                  id="location"
                  className={showErrors && errors.location ? "field-error" : ""}
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="Miesto udalosti ..."
                  aria-invalid={showErrors && errors.location}
                  aria-describedby={showErrors && errors.location ? "location-error" : undefined}
                />
                {showErrors && errors.location && (
                  <p className="error-message" id="location-error">
                    Zadajte približné miesto udalosti.
                  </p>
                )}
              </div>
            )}

            <div className="description-group">
              <label htmlFor="description">Popis udalosti</label>
              <div
                className={`textarea-wrap${showErrors && errors.description ? " field-error" : ""}`}
              >
                <textarea
                  id="description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Napíšte čo najviac informácií o udalosti..."
                  aria-invalid={showErrors && errors.description}
                  aria-describedby={
                    showErrors && errors.description ? "description-error" : undefined
                  }
                />
                <button className="send-button" type="submit" aria-label="Odoslať hlásenie">
                  <img src={gpsAvailable ? "/assets/9e286.svg" : "/assets/d4ab7.svg"} alt="" />
                </button>
              </div>
              {showErrors && errors.description && (
                <p className="error-message" id="description-error">
                  Opíšte, čo sa stalo.
                </p>
              )}
            </div>
          </form>
        </main>
      )}
    </div>
  );
}
