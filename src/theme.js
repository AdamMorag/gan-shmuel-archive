import { createTheme, Button, TextInput, Select, Textarea, NumberInput, Modal } from '@mantine/core';

const green = ['#eef4ee', '#e6eee5', '#c9dbc9', '#a6c3a8', '#7fa583', '#5a8a65', '#3d7050', '#2f6048', '#24513d', '#173e31'];
const sun = ['#fbf0e4', '#f8e6d3', '#f1cfaa', '#e8b07c', '#d98f52', '#bd6029', '#a4521f', '#8c471c', '#703713', '#512808'];

// Older volunteers: large type, large targets, strong contrast. Sizes are set once here.
export const theme = createTheme({
  fontFamily: 'Heebo, Arial, sans-serif',
  headings: { fontFamily: 'Heebo, Arial, sans-serif', fontWeight: '700' },
  primaryColor: 'brand',
  primaryShade: 8,
  defaultRadius: 'md',
  fontSizes: { xs: '13px', sm: '15px', md: '17px', lg: '19px', xl: '22px' },
  colors: { brand: green, sun },
  components: {
    Button: Button.extend({ defaultProps: { size: 'lg' }, styles: { root: { fontWeight: 700 } } }),
    TextInput: TextInput.extend({ defaultProps: { size: 'lg' } }),
    NumberInput: NumberInput.extend({ defaultProps: { size: 'lg' } }),
    Select: Select.extend({ defaultProps: { size: 'lg', allowDeselect: false, comboboxProps: { withinPortal: true } } }),
    Textarea: Textarea.extend({ defaultProps: { size: 'lg' } }),
    Modal: Modal.extend({ defaultProps: { centered: true, radius: 'lg', overlayProps: { backgroundOpacity: 0.55 } } }),
  },
});
