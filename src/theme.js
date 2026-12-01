import { createTheme, Button, TextInput, Select, Textarea, NumberInput, Modal } from '@mantine/core';

const green = ['#eef6ec', '#dfeadb', '#c3d8bd', '#a2c29a', '#7fa974', '#5f8f55', '#3f7a3a', '#2f6b3a', '#1f5130', '#143a22'];
const sun = ['#fff3e6', '#fde3c8', '#f9c590', '#f5a653', '#f08a28', '#e8751a', '#c25e0e', '#9d4a08', '#7a3a05', '#5a2a03'];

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
