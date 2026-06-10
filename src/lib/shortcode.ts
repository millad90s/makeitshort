import { customAlphabet } from "nanoid";

// Avoid ambiguous characters (0/O, 1/l/I) for friendlier short codes.
const alphabet =
  "23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

export const generateCode = customAlphabet(alphabet, 7);
