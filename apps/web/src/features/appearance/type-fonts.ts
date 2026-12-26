import { Anek_Latin } from "next/font/google";

/**
 * Anek, the shortlisted alternative to the current fonts (type-options.css). preload is off, so a visitor who stays
 * on the current fonts does not download it: the browser fetches the file only when Anek is chosen.
 */
const anek = Anek_Latin({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-anek", preload: false });

export const typeVariables = anek.variable;
