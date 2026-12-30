set -e
commit=15e4f4b19f7c0f1efaa51ce092f0d967758267c9
mkdir -p ui-sdk node_modules/@ui-sdk
curl -fsSL "https://codeload.github.com/vercel-labs/ui/tar.gz/$commit" | tar -xz -C ui-sdk --strip-components=1 --wildcards '*/packages/core/*' '*/packages/react/*' '*/tsconfig.base.json'
for name in core react; do ln -sfn "../../ui-sdk/packages/$name" "node_modules/@ui-sdk/$name"; done
