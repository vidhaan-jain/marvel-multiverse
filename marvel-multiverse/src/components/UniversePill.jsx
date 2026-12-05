import { themeOf, themeVars } from '../lib/themes.js';

// The rounded universe badge from the book's colour key
export default function UniversePill({ id, small, as: Tag = 'span', ...rest }) {
  if (!id) return null;
  return (
    <Tag className={`upill ${small ? 'small' : ''}`} style={themeVars(id)} {...rest}>
      <span>{themeOf(id).name}</span>
    </Tag>
  );
}
