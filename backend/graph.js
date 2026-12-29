import { MessagesAnnotation, StateGraph } from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import webSearchTool from "./tools/webSearchTool.js";
import urlFetchTool from "./tools/urlFetchTool.js";
import llm from "./config/llm.js";

const tools = [webSearchTool, urlFetchTool];

const llmWithTools = llm.bindTools(tools);

const llmRes = async (state) => {
  const response = await llmWithTools.invoke(state.messages);

  return { messages: [response] };
};

const toolNode = new ToolNode(tools);

const shouldContinue = async (state) => {
  const lastMessage = state.messages[state.messages.length - 1];

  if (lastMessage?.tool_calls?.length > 0) {
    return "toolNode";
  } else {
    return "__end__";
  }
};

const graph = new StateGraph(MessagesAnnotation)
  .addNode("llm", llmRes)
  .addNode("toolNode", toolNode)
  .addEdge("__start__", "llm")
  .addConditionalEdges("llm", shouldContinue)
  .addEdge("toolNode", "llm")
  .compile();

export default graph;
