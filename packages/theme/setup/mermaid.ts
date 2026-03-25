import { defineMermaidSetup } from "@slidev/types";

export default defineMermaidSetup(() => ({
  theme: "base",
  themeVariables: {
    fontSize: "11px",
    primaryColor: "#dff2ef",
    primaryBorderColor: "#083968",
    primaryTextColor: "#121F2B",
    lineColor: "#083968",
    secondaryColor: "#EAF5FC",
    tertiaryColor: "#EAF5FC",
    clusterBkg: "#EAF5FC",
    clusterBorder: "transparent",
    edgeLabelBackground: "#EAF5FC",
    edgeLabelColor: "#121F2B",
    edgeLabelPadding: "4px",
    titleColor: "#121F2B",
  },
}));
