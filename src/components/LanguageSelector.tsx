import React, { FC } from "react";
import { LANGUAGES } from "@/app/constants";

interface LanguageSelectorProps {
  language: string;
  onLanguageChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
}

const LanguageSelector = ({
  language,
  onLanguageChange,
}: {
  language: string;
  onLanguageChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
}) => {
  return (
    <div className="flex items-center">
      <select
        id="language"
        name="language"
        value={language}
        onChange={onLanguageChange}
        className="block w-full px-3 py-2 text-white bg-navy border border-gray-300 rounded-lg focus:ring-2 focus:ring-gold focus:border-transparent transition-shadow font-chillax font-semibold"
      >
        {LANGUAGES.map((name) => (
          <option key={name} value={name}>{name}</option>
        ))}
      </select>
    </div>
  );
};

export default LanguageSelector;
