import MarkdownIt from "markdown-it"

export const md = new MarkdownIt({
    html: false,
    linkify: true,
    typographer: true,
    breaks: true,
})

// const defaultRender =
//     md.renderer.rules.link_open ||
//     function (tokens, idx, options, self) {
//         return self.renderToken(tokens, idx, options)
//     }

// md.renderer.rules.link_open = function (tokens, idx, options, env, self) {
//     const aIndex = tokens[idx].attrIndex("target")
//     if (aIndex < 0) tokens[idx].attrPush(["target", "_blank"])
//     else tokens[idx].attrs![aIndex][1] = "_blank"

//     const relIndex = tokens[idx].attrIndex("rel")
//     if (relIndex < 0) tokens[idx].attrPush(["rel", "noopener noreferrer"])
//     else tokens[idx].attrs![relIndex][1] = "noopener noreferrer"

//     return defaultRender(tokens, idx, options, env, self)
// }

// export function warningPlugin(mdLib: typeof md) {
//     mdLib.block.ruler.before("fence", "warning_block", (state, startLine, endLine, silent) => {
//         const startPos = state.bMarks[startLine] + state.tShift[startLine]
//         const maxPos = state.eMarks[startLine]
//         const line = state.src.slice(startPos, maxPos).trim()

//         if (line !== ":::warning") return false

//         let nextLine = startLine + 1
//         let found = false
//         const contentLines: string[] = []

//         while (nextLine < endLine) {
//             const sPos = state.bMarks[nextLine] + state.tShift[nextLine]
//             const ePos = state.eMarks[nextLine]
//             const text = state.src.slice(sPos, ePos)

//             if (text.trim() === ":::") {
//                 found = true
//                 break
//             }

//             contentLines.push(text)
//             nextLine++
//         }

//         if (!found) return false

//         const token = state.push("html_block", "", 0)
//         token.content = `<div class="markdown-warning">${mdLib.renderInline(contentLines.join("\n"))}</div>`
//         state.line = nextLine + 1
//         return true
//     })
// }