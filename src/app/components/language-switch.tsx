import { useGlobal } from "../../context-providers/global-provider";

export default function LanguageSwitch() {
    const { language, selectLanguage } = useGlobal();
    return (
        <div
            className="language-switch"
            data-language={language}
            role="group"
            aria-label={language === "id" ? "Bahasa" : "Language"}
        >
            {(["id", "en"] as const).map((code) => (
                <button
                    type="button"
                    key={code}
                    lang={code}
                    aria-label={code === "id" ? "Bahasa Indonesia" : "English"}
                    aria-pressed={language === code}
                    onClick={() => selectLanguage(code)}
                >
                    {code.toUpperCase()}
                </button>
            ))}
        </div>
    );
}
