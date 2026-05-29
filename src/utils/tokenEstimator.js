export const estimateTokens = (text = "") => {
  return Math.ceil(String(text).length / 4);
};
