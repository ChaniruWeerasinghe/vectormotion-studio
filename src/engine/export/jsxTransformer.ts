const ATTR_MAP: Record<string, string> = {
  'stroke-width': 'strokeWidth',
  'stroke-linecap': 'strokeLinecap',
  'stroke-dasharray': 'strokeDasharray',
  'stroke-opacity': 'strokeOpacity',
  'fill-opacity': 'fillOpacity',
  'stop-color': 'stopColor',
  'stop-opacity': 'stopOpacity',
  'flood-color': 'floodColor',
  'flood-opacity': 'floodOpacity',
  'class=': 'className=',
};

/**
 * Converts a serialized SVG string into a React TypeScript (.tsx) component.
 */
export function toReactComponent(svgString: string, componentName: string): string {
  const safeName =
    componentName.replace(/[^a-zA-Z0-9]/g, '') || 'VectorMotionIcon';
  const pascalName = safeName.charAt(0).toUpperCase() + safeName.slice(1);

  let jsxBody = svgString;
  for (const [kebab, camel] of Object.entries(ATTR_MAP)) {
    jsxBody = jsxBody.split(kebab).join(camel);
  }

  // Replace root width/height with size prop and spread className
  jsxBody = jsxBody.replace(
    /<svg([^>]*)width="[^"]*"([^>]*)height="[^"]*"([^>]*)>/,
    '<svg$1width={size}$2height={size}$3 className={className}>'
  );

  // Wrap <style> content in template literal if present
  jsxBody = jsxBody.replace(
    /<style>([\s\S]*?)<\/style>/g,
    '<style>{`$1`}</style>'
  );

  return `import React from 'react';

interface ${pascalName}Props {
  className?: string;
  size?: number | string;
}

export function ${pascalName}({ className = '', size = 120 }: ${pascalName}Props) {
  return (
    ${jsxBody}
  );
}
`;
}
