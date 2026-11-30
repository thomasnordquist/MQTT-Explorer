/**
 * Resolves the topic a message from the publish panel is sent to,
 * or undefined if nothing should be sent.
 *
 * - Without a manual topic, the topic selected in the tree is used unchanged.
 * - A manual topic typed by the user is trimmed: white space around it is removed,
 *   white space inside it is kept. Blank text publishes nothing.
 * - A manual topic that was not typed (copied from the tree selection or the publish history)
 *   is an exact topic. It is kept as is, because MQTT topics may legally start or end with
 *   white space.
 */
export function resolvePublishTopic(
  manualTopic: string | undefined,
  manualTopicTyped: boolean | undefined,
  selectedTopicPath: string | undefined
): string | undefined {
  if (manualTopic === undefined) {
    return selectedTopicPath || undefined
  }

  if (manualTopicTyped) {
    return manualTopic.trim() || undefined
  }

  return manualTopic || undefined
}
