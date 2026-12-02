import MuiButton from '@mui/material/Button'
import type { ButtonProps } from '@mui/material/Button'

export function Button({ children, ...props }: ButtonProps) {
  return (
    <MuiButton
      {...props}
      variant="contained"
    >
      {children}
    </MuiButton>
  )
}
