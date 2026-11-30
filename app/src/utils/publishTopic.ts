/**
 * Resolves the topic a message from the publish panel is sent to,
 * or undefined if nothing should be sent.
 *
 * - Without text, the topic selected in the tree is used unchanged.
 * - Typed text is trimmed: white space around it is removed, white space inside it is kept.
 *   Blank text publishes nothing.
 * - An exact topic is kept as is, because MQTT topics may legally start or end with white space.
 *
 * @param text the text of the Topic field (state.publish.manualTopic)
 * @param typed true when the user typed the text, false when it is an exact topic copied
 *   from the tree selection or the publish history
 * @param selectedPath the path of the topic selected in the tree
 */
export default function resolvePublishTopic(text?: string, typed?: boolean, selectedPath?: string) {
  if (text === undefined) {
    return selectedPath || undefined
  }

  if (typed) {
    return text.trim() || undefined
  }

  return text || undefined
}
