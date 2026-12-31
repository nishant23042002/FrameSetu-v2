/** The public showcase is compiled separately from local workflow testing. */
export const showcase = process.env.NEXT_PUBLIC_FRAMESETU_SHOWCASE === "1";
export const pilot = process.env.NEXT_PUBLIC_FRAMESETU_PILOT === "1";
