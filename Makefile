.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara129 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara129 demo

grafico:
	./bin/ara129 grafico > assets/grafico.svg

serve:
	./bin/ara129 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara129 grafico > /tmp/ara129-grafico-check.svg
	diff assets/grafico.svg /tmp/ara129-grafico-check.svg
	./bin/ara129 demo > /dev/null
	./bin/ara129 analisar exemplo/sessoes.json > /dev/null
	./bin/ara129 planejar 180 > /dev/null

clean:
	rm -rf node_modules dist
