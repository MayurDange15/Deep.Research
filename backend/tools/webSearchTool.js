import { tool } from "@langchain/core/tools";
import ateve from "../config/ateve.js";
import z from "zod";

const webSearchTool = tool(
  async ({ query }) => {
    try {
      const response = await ateve.search({
        query,
        maxResults: 10,
        safeSearch: false,
        content: {
          text: {
            format: "markdown",
          },
        },
      });

      return JSON.stringify(response);
    } catch (error) {
      return `Web search failed for "${query}": ${error?.message || "Unknown error"}`;
    }
  },
  {
    name: "web_search_tool",
    description: "Search the internet for latest information and research",
    schema: z.object({
      query: z.string().describe("Web Search Query"),
    }),
  },
);

export default webSearchTool;
