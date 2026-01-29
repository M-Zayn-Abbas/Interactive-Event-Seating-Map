import { ThemeProvider } from "@/components/ThemeProvider";
import { SeatingMap } from "@/components/SeatingMap";

const Index = () => {
  return (
    <ThemeProvider defaultTheme="light">
      <SeatingMap />
    </ThemeProvider>
  );
};

export default Index;
