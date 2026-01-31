// Paano mag run?
//First Solution:
// open mo terminal
// type mo java keanLyrics


// Second Solution:
// or pag di gumana may playbutton sa right side

// Third Solution:
// or kapag di paren gumana 
// open mo terminal
// javac keanLyrics.java
// java keanLyrics



public class keanLyrics {
    
    static class LyricLine {
        String text;
        int delayMs;
        
        LyricLine(String text, int delayMs) {
            this.text = text;
            this.delayMs = delayMs;
        }
    }
    
    public static void main(String[] args) {
        LyricLine line1 = new LyricLine("Baby, I'd give up anything to debug inside this file", 1000);
        LyricLine line2 = new LyricLine("Baby, I fall in love again come every compile time", 1500);
        LyricLine line3 = new LyricLine("My teacher taught me organize classes wisely, but I don't have to try", 1200);
        LyricLine line4 = new LyricLine("'Cause baby, I fall in love every compile time", 2000);
        
        LyricLine[] lyrics = {line1, line2, line3, line4};
        
        try {
            for (LyricLine line : lyrics) {
                System.out.println(line.text);
                Thread.sleep(line.delayMs);
            }
        } catch (InterruptedException e) {
            System.err.println("Interrupted: " + e.getMessage());
        }
    }
}