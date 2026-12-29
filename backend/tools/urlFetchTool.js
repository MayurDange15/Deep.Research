import { tool } from "@langchain/core/tools";
import ateve from "../config/ateve.js";
import z from "zod";

const urlFetchTool = tool(
  async ({ url }) => {
    try {
      const response = await ateve.fetch(url);
      return JSON.stringify(response);
    } catch (error) {
      return `Failed to fetch URL (${url}): ${error?.message || "Unknown error"}`;
    }
  },
  {
    name: "url_fetch_tool",
    description:
      "Fetch and extract content from a specific URL to retrieve detailed information from web pages, articles, and documentations.",
    schema: z.object({
      url: z
        .string()
        .describe("The full HTTP or HTTPS URL of the web page to fetch"),
    }),
  },
);

export default urlFetchTool;
