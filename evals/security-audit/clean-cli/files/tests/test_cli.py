from csvtidy.cli import main


def test_filters_and_trims(tmp_path):
    src, dst = tmp_path / "in.csv", tmp_path / "out.csv"
    src.write_text("user,password,age\n ann ,hunter2,20\nbob,letmein,12\n,,\n")
    main([str(src), str(dst), "--where", "age>=18"])
    assert dst.read_text().split() == ["user,password,age", "ann,hunter2,20"]
