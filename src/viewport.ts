/**
 * "Compact" screens get the mobile layout of the 3D scene: phones in any orientation narrower
 * than 768px, and tablets held upright (portrait), where the wide desktop camera would put the
 * avatar's face right under the content panels.
 */
export const isCompact = (width: number, height: number) => width < 768 || width / Math.max(1, height) < 0.9
