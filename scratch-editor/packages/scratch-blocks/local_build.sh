if [ -d "../../node_modules/google-closure-library" ]; then
  CLOSURE_PATH="../../node_modules/google-closure-library"
elif [ -d "../google-closure-library" ]; then
  CLOSURE_PATH="../google-closure-library"
else
  echo "ERROR: Closure Library not found. Please install it in node_modules or as a sibling directory."
  exit 1
fi

# Find the Closure Compiler.
if [ -f "../../node_modules/google-closure-compiler/compiler.jar" ]; then
  COMPILER="../../node_modules/google-closure-compiler/compiler.jar"
elif [ -f closure-compiler*.jar ]; then
  COMPILER="closure-compiler*.jar"
else
  echo "ERROR: Closure Compiler not found."
  echo "Download from this URL, and place jar file in current directory."
  echo "https://dl.google.com/closure-compiler/compiler-latest.zip"
  exit 1
fi

echo Using $COMPILER as the compiler.
rm local_blockly_compressed_vertical.js 2> /dev/null
echo Compiling Scratch-Blocks..
java -jar $COMPILER \
  --js="$CLOSURE_PATH/closure/goog/**.js" \
  --js="$CLOSURE_PATH/third_party/closure/goog/**.js" \
  --js='core/**.js' \
  --js='!core/block_render_svg_horizontal.js' \
  --generate_exports \
  --warning_level='DEFAULT' \
  --compilation_level SIMPLE_OPTIMIZATIONS \
  --dependency_mode=STRICT \
  --entry_point=Blockly \
  --manage_deps \
  --js_output_file local_blockly_compressed_vertical.js




if [ -s local_blockly_compressed_vertical.js ]; then
  echo Compilation OK.
else
  echo Compilation FAIL.
  exit 1
fi
