import { z } from "zod";
import fixtures from "./merchants.json";
import { merchantSchema } from "../types";
export const merchants = z.array(merchantSchema).parse(fixtures);
