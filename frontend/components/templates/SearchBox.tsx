import React,{ useState,useEffect, KeyboardEvent, useRef,useCallback} from "react";
import { useRouter } from "next/router";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Divider from "@mui/material/Divider";
import FormControlLabel from "@mui/material/FormControlLabel";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import InputBase from "@mui/material/InputBase";
import ListItemButton from "@mui/material/ListItemButton";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { useQuery,useQueryClient } from "@tanstack/react-query";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";

import CustomLoading from "@/components/atoms/CustomLoading";
import DropDownOption from "@/components/atoms/DropDownOption";
import type { SearchType, SortOptionType,Page } from "@/types/search";
import convertMilliToDay from "@/utils/convertMilliToDay";
import snackbar from "@/utils/snackbar";
import apiFetch, { getApiErrorMessage } from "@/utils/apiFetch";
import { useWeatherTheme } from "@/store/Weather";

import ArrowDropUpIcon from "@mui/icons-material/ArrowDropUp";
import SearchIcon from "@mui/icons-material/Search";
import TuneIcon from "@mui/icons-material/Tune";

const GALL_NAME_MAP: Record<string, string> = {
  whiskey: "위스키",
  beer: "크래프트맥주",
  brandy: "브랜디",
  cock_tail: "칵테일",
  nuncestbibendum: "세계주류",
  rum: "럼",
  oaksusu: "옥수수물",
};
const ALL_OTHER_GALL_IDS = Object.keys(GALL_NAME_MAP);
const LIQUOR_GALL_NAME_MAP: Record<string, string> = {
  whiskey: "위스키",
  isleofjura: "주라섬",
  campbeltown: "캠벨타운",
  islay: "아일라",
  oaksusu: "옥수수물",
};

type SubmittedSearch = {
  searchInput: string;
  searchOptionA2: string;
  searchOptionA3: string;
  searchOptionO1: string;
  searchOptionO2: string;
  searchOptionO3: string;
  age: string;
  nickname: string;
  notWord: string;
  isOtherSearch: boolean;
  selectedGallIds: string[];
  selectedLiquorGallId: string;
};

const SearchBox = () => {
  const weatherTheme = useWeatherTheme();
  const router = useRouter();
  const [searchInput, setSearchInput] = useState("");
  const [searchOptionA2, setSearchOptionA2] = useState("");
  const [searchOptionA3, setSearchOptionA3] = useState("");
  const [searchOptionO1, setSearchOptionO1] = useState("");
  const [searchOptionO2, setSearchOptionO2] = useState("");
  const [searchOptionO3, setSearchOptionO3] = useState("");
  const [age, setAge] = useState("");
  const [nickname, setNickname] = useState("");
  const [notWord, setNotWord] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [displayedPost, setDisplayedPost] = useState(20);
  const [displayedPage, setDisplayedPage] = useState(0);

  const [data,setData] = useState<SearchType[]>([]);
  const [hasMoreData, setHasMoreData] = useState(true);

  const [isOpenSearchTools, setIsOpenSearchTools] = useState(true);
  const [isOtherSearch, setIsOtherSearch] = useState(false);
  const [selectedGallIds, setSelectedGallIds] = useState<Set<string>>(new Set(ALL_OTHER_GALL_IDS));
  const [selectedLiquorGallId, setSelectedLiquorGallId] = useState("");
  const [isOpenGalleryOptions, setIsOpenGalleryOptions] = useState(false);
  const [sortOption, setSortOption] = useState<SortOptionType>("최신순");

  const [visitedPostList, setVisitedPostList] = useState<number[]>([]);
  const [recentlyVisitedPost, setRecentlyVisitedPost] = useState<number>(0);
  const [totalElements,setTotalElements] = useState(0);
  const boxRef = useRef(null);

  const [isSearchButtonClicked,setIsSearchButtonClicked] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [submittedSearch, setSubmittedSearch] = useState<SubmittedSearch | null>(null);
  const [searchRevision, setSearchRevision] = useState(0);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  
  //스크롤 이슈 해결
  useEffect(() => {
    const setViewportHeight = () => {
      document.documentElement.style.setProperty(
        "--app-height",
        `${window.innerHeight}px`
      );
    };

    setViewportHeight();
    window.addEventListener("resize", setViewportHeight);
    window.addEventListener("orientationchange", setViewportHeight);

    return () => {
      window.removeEventListener("resize", setViewportHeight);
      window.removeEventListener("orientationchange", setViewportHeight);
    };
  }, []);

  const BASE_URL = "https://gall.dcinside.com/mgallery/board/view/?id="
  const checkIsEmptyInput = () =>
    searchInput.trim() === "" &&
    searchOptionA2.trim() === "" &&
    searchOptionA3.trim() === "" &&
    searchOptionO1.trim() === "" &&
    searchOptionO2.trim() === "" &&
    searchOptionO3.trim() === "" &&
    age.trim() === "" &&
    nickname.trim() === "";

  // URL 업데이트 함수
  const updateURLParams = () => {
    const query: any = {};

    // AND 검색어들
    const andWords = [searchInput.trim(), searchOptionA2.trim(), searchOptionA3.trim()].filter(Boolean);
    if (andWords.length > 0) {
      query.andWords = andWords;
    }

    // OR 검색어들
    const orWords = [searchOptionO1.trim(), searchOptionO2.trim(), searchOptionO3.trim()].filter(Boolean);
    if (orWords.length > 0) {
      query.orWords = orWords;
    }

    // 나머지 파라미터들
    if (age.trim()) query.age = age.trim();
    if (nickname.trim()) query.nickname = nickname.trim();
    if (notWord.trim()) query.notWord = notWord.trim();
    if (isOtherSearch) query.type = "other";

    // URL 업데이트 (shallow routing으로 페이지 리로드 없이 URL만 변경)
    router.push({
      pathname: router.pathname,
      query: query,
    }, undefined, { shallow: true });
  };

  const onSearch = () => {
    if (isOpenSearchTools) {
      if (checkIsEmptyInput()) {
        snackbar("검색어를 입력하세요.");
        return;
      }
    } else {
      if (searchInput.trim() === "") {
        snackbar("검색어를 입력하세요.");
        return;
      }
      setSearchInput(searchInput.trim());
      setSearchQuery(searchInput.trim());
    }
    setIsSearchButtonClicked(true);
    setDisplayedPage(0);
    setDisplayedPost(20);
    setData([]);
    setHasMoreData(false);
    setSubmittedSearch({
      searchInput: searchInput.trim(),
      searchOptionA2: searchOptionA2.trim(),
      searchOptionA3: searchOptionA3.trim(),
      searchOptionO1: searchOptionO1.trim(),
      searchOptionO2: searchOptionO2.trim(),
      searchOptionO3: searchOptionO3.trim(),
      age: age.trim(),
      nickname: nickname.trim(),
      notWord: notWord.trim(),
      isOtherSearch,
      selectedGallIds: Array.from(selectedGallIds).sort(),
      selectedLiquorGallId,
    });
    setSearchRevision((revision) => revision + 1);

    // URL 업데이트
    updateURLParams();

  };

  const enterKeyEventOnSearch = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter") {
      onSearch();

      e.preventDefault();
      const target = e.target as HTMLInputElement;
      target.blur();
    }
  };

  const getData = async (search: SubmittedSearch, page = 0): Promise<Page<SearchType>> => {
    const galleryQuery = search.isOtherSearch
      ? search.selectedGallIds.length > 0
        ? search.selectedGallIds.map(id => `gallIds=${encodeURIComponent(id)}`).join('&')
        : 'gallIds=__none__'
      : search.selectedLiquorGallId ? `gallId=${encodeURIComponent(search.selectedLiquorGallId)}` : '';

    return apiFetch<Page<SearchType>>(
      `/api/review/${
        search.isOtherSearch ? "other?" : "whiskey?"
      }${search.searchInput ? `andWords=${encodeURIComponent(search.searchInput)}&` : ""}`
      + (search.searchOptionA2 ? `andWords=${encodeURIComponent(search.searchOptionA2)}&` : "")
      + (search.searchOptionA3 ? `andWords=${encodeURIComponent(search.searchOptionA3)}&` : "")
      + (search.searchOptionO1 ? `orWords=${encodeURIComponent(search.searchOptionO1)}&` : "")
      + (search.searchOptionO2 ? `orWords=${encodeURIComponent(search.searchOptionO2)}&` : "")
      + (search.searchOptionO3 ? `orWords=${encodeURIComponent(search.searchOptionO3)}&` : "")
      + (search.age ? `age=${encodeURIComponent(search.age)}&` : "")
      + (search.nickname ? `nickname=${encodeURIComponent(search.nickname)}&` : "")
      + (search.notWord ? `notWord=${encodeURIComponent(search.notWord)}&` : "")
      + (galleryQuery ? galleryQuery + '&' : '')
      + `page=${page}&size=20&sortField=postDate&direction=DESC`
    );
  };
  const queryClient = useQueryClient();
  const searchCacheKey = ["search", searchRevision];

  //로딩 적용하지 않기 위해 별도 함수 작성
  const searchWithPage = async (page: number) => {
    try {
      const result = await queryClient.fetchQuery(
        [...searchCacheKey, page],
        () => getData(submittedSearch!, page)
      );
      // 수동으로 onSuccess 로직 처리
      setHasMoreData(result.page.totalPages != result.page.number+1);
      setTotalElements(result.page.totalElements);
      setIsSearchButtonClicked(true);
      if (result.content){
        if (page === 0) {
          setData(result.content);
        }
        else{
          setData((prevData) => [...prevData, ...result.content]); // 기존 데이터에 이어붙이기
        }
      }else{
        setData([]);
      }
    } catch (err) {
      snackbar(getApiErrorMessage(err));
    }
  };

  const { isFetching, isInitialLoading } = useQuery(
    [...searchCacheKey, 0],
    () => getData(submittedSearch!, 0),
    {
      enabled: submittedSearch !== null && isSearchButtonClicked,
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 60,
      onSuccess: (data) => {
        setHasMoreData(data.page.totalPages != data.page.number+1);
        setTotalElements(data.page.totalElements);

        if (data.content){  //검색 결과 존재
          if (displayedPage === 0) {  //첫 페이지면 데이터 교체
            setData(data.content);
          }
          else{ //페이지 1 이상이면 '다음', 데이터 이어붙이기
            setData((prevData) => [...prevData, ...data.content]);
          }
        }else{  //검색결과 없음
          setData([]);
        }
      },
      onError: (err) => snackbar(getApiErrorMessage(err)),
      //onSettled: ()=>{console.log("refetch!")} //테스트용
    }
  );

  const handleLoadMore = () => {
    const nextPage = displayedPage + 1;
    searchWithPage(nextPage);
    setDisplayedPost((prev) => prev + 20);
    setDisplayedPage(nextPage);
  };

  const isLoading = isInitialLoading;

  const addVisitedList = (visitedPostId: number) => {
    if (!visitedPostList.includes(visitedPostId))
      setVisitedPostList([...visitedPostList, visitedPostId]);
  };

  const handleDeleteAllInput = () => {
    setSearchInput("");
    setSearchOptionA2("");
    setSearchOptionA3("");
    setSearchOptionO1("");
    setSearchOptionO2("");
    setSearchOptionO3("");
    setAge("");
    setNickname("");
    setNotWord("");
  };

  // 초기 로드 시 URL 파라미터에서 검색 조건 읽어오기
  useEffect(() => {
    if (!router.isReady || !isInitialLoad) return;

    const { andWords, orWords, age: urlAge, nickname: urlNickname, notWord: urlNotWord, type } = router.query;

    // URL에 검색 파라미터가 있는 경우
    if (andWords || orWords || urlAge || urlNickname || urlNotWord) {
      const initialAndWords = andWords ? (Array.isArray(andWords) ? andWords : [andWords]) : [];
      const initialOrWords = orWords ? (Array.isArray(orWords) ? orWords : [orWords]) : [];
      const initialAge = urlAge ? (Array.isArray(urlAge) ? urlAge[0] : urlAge) : "";
      const initialNickname = urlNickname ? (Array.isArray(urlNickname) ? urlNickname[0] : urlNickname) : "";
      const initialNotWord = urlNotWord ? (Array.isArray(urlNotWord) ? urlNotWord[0] : urlNotWord) : "";
      const initialIsOtherSearch = type === "other";
      // AND 검색어 설정
      if (andWords) {
        const andWordsArray = initialAndWords;
        if (andWordsArray[0]) setSearchInput(andWordsArray[0]);
        if (andWordsArray[1]) setSearchOptionA2(andWordsArray[1]);
        if (andWordsArray[2]) setSearchOptionA3(andWordsArray[2]);
      }

      // OR 검색어 설정
      if (orWords) {
        const orWordsArray = initialOrWords;
        if (orWordsArray[0]) setSearchOptionO1(orWordsArray[0]);
        if (orWordsArray[1]) setSearchOptionO2(orWordsArray[1]);
        if (orWordsArray[2]) setSearchOptionO3(orWordsArray[2]);
      }

      // 나머지 파라미터 설정
      if (urlAge) setAge(Array.isArray(urlAge) ? urlAge[0] : urlAge);
      if (urlNickname) setNickname(Array.isArray(urlNickname) ? urlNickname[0] : urlNickname);
      if (urlNotWord) setNotWord(Array.isArray(urlNotWord) ? urlNotWord[0] : urlNotWord);
      if (type === "other") setIsOtherSearch(true);

      setSubmittedSearch({
        searchInput: initialAndWords[0] || "",
        searchOptionA2: initialAndWords[1] || "",
        searchOptionA3: initialAndWords[2] || "",
        searchOptionO1: initialOrWords[0] || "",
        searchOptionO2: initialOrWords[1] || "",
        searchOptionO3: initialOrWords[2] || "",
        age: initialAge,
        nickname: initialNickname,
        notWord: initialNotWord,
        isOtherSearch: initialIsOtherSearch,
        selectedGallIds: Array.from(selectedGallIds).sort(),
        selectedLiquorGallId,
      });
      setSearchRevision((revision) => revision + 1);

      // 검색 실행
      setIsSearchButtonClicked(true);
      setIsInitialLoad(false);

      // 검색 실행 (약간의 지연을 두어 상태가 업데이트된 후 실행)
    } else {
      setIsInitialLoad(false);
    }
  }, [router.isReady, router.query]);

  return (
    <Box
      sx={{
        backgroundColor: weatherTheme.background,
        position: isSearchButtonClicked
          ? { xs: "fixed", md: "relative" }
          : "relative",

        top: isSearchButtonClicked
          ? { xs: "var(--notice-height, 0px)", md: 0 }
          : "auto",
        left: isSearchButtonClicked ? 0 : "auto",
        right: isSearchButtonClicked ? 0 : "auto",
        bottom: isSearchButtonClicked ? 0 : "auto",

        height: isSearchButtonClicked
          ? "var(--content-height, 100dvh)"
          : "auto",

        width: isSearchButtonClicked
          ? { xs: "100%", md: "auto" }
          : "auto",

        overflow: isSearchButtonClicked ? "hidden" : "visible",

        display: "flex",
        flexDirection: "column",

        // 검색 결과 화면에서는 내부 요소 가운데 정렬
        // 메인 화면에서는 기존 흐름 유지
        alignItems: isSearchButtonClicked ? "center" : "stretch",

        minHeight: 0,
        boxSizing: "border-box",

        maxWidth: isSearchButtonClicked
          ? { xs: "100%", md: "680px" }
          : "680px",

        // 여기 중요: 검색 전에는 기존처럼 세로 위치 확보
        mt: isLoading || isSearchButtonClicked
          ? 0
          : isOpenSearchTools
            ? isOtherSearch
              ? { xs: "calc(30vh - 38px)", md: "calc(30vh - 20px)" }
              : "30vh"
            : "35vh",

        mb: isSearchButtonClicked
          ? 0
          : isOpenSearchTools
            ? isOtherSearch
              ? { xs: "calc(30vh - 38px)", md: "calc(30vh - 20px)" }
              : "30vh"
            : "50vh",

        transition: ".5s",
      }}
    >
      <Typography
        variant="h5"
        sx={{
          fontWeight: 700,
          my: 2,
          color: weatherTheme.text,
           width: isSearchButtonClicked || isLoading
          ? { xs: "90vw", sm: "95vw", md: "100%" }
          : "auto",

        maxWidth: "680px",
        boxSizing: "border-box",

        textAlign: isSearchButtonClicked || isLoading ? "left" : "center",
        }}
      >
        {isOtherSearch ? "기타 리뷰 검색하기" : "리뷰 검색하기"}
      </Typography>
      <Box sx={{ mb: 2 }}>
        <Paper
          component="form"
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            px: 1,
            width: { xs: "90vw", sm: "95vw", md: "auto" },
            maxWidth: "680px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <Box sx={{ width: "100%", display: "flex" }}>
            <InputBase
              disabled={isOpenSearchTools || isLoading}
              type="search"
              placeholder="리뷰를 검색하세요."
              sx={{
                flex: 1,
                opacity: isOpenSearchTools ? 0 : 1,
                height: isOpenSearchTools ? 0 : "40px",
                transition: ".5s",
                mr: { xs: "15vw", sm: "10vw", md: "8vw", lg: "6vw" },

                "input::-webkit-search-cancel-button": { display: "none" },
              }}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyPress={enterKeyEventOnSearch}
            />
            <IconButton
              type="button"
              disabled={isLoading}
              aria-label="search filter button"
              sx={{
                p: "8px",
                position: "absolute",
                top: isOpenSearchTools ? "-4px" : 0,
                right: isOpenSearchTools ? "-4px" : "40px",
                transition: ".5s",
              }}
              onClick={() => setIsOpenSearchTools(!isOpenSearchTools)}
            >
              {isOpenSearchTools ? (
                <ArrowDropUpIcon fontSize="medium" />
              ) : (
                <TuneIcon />
              )}
            </IconButton>
            <Button
              size="small"
              disabled={isLoading}
              aria-label="search"
              onClick={onSearch}
              sx={{
                display: isOpenSearchTools ? "none" : "inline-flex",
                position: "absolute",
                top: "4px",
                right: "12px",
                minWidth: 0,
                bgcolor: "transparent",
                color: "gray",
                transition: ".5s",
                px: 1,
                height: "32px",

                ":active": {
                  bgcolor: "transparent",
                },
                ":hover": {
                  bgcolor: "transparent",
                },
                ":disabled": {
                  opacity: 0.8,
                },
              }}
            >
              <SearchIcon />
            </Button>
          </Box>

          <Box
            sx={{
              width: "100%",
              maxHeight: isOpenSearchTools
                ? isOpenGalleryOptions
                  ? { xs: "500px", md: "440px" }
                  : { xs: "360px", md: "320px" }
                : 0,
              overflow: "hidden",
              transition: ".5s",
            }}
          >
            <Box sx={{ display: "flex", width: "100%", my: 1, gap: 0.5 }}>
              <Box
                sx={{
                  backgroundColor: "var(--accent, #755139)",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  color: "white",
                  fontWeight: 700,
                  borderRadius: 2,
                  width: "57px",
                  p: 0.5,
                  mr: 0.5,
                }}
              >
                AND
              </Box>
              <InputBase
                type="search"
                disabled={isLoading}
                placeholder="option1"
                sx={{ flexBasis: "25%" }}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyPress={enterKeyEventOnSearch}
              />
              <InputBase
                type="search"
                disabled={isLoading}
                placeholder="option2"
                sx={{ flexBasis: "25%" }}
                value={searchOptionA2}
                onChange={(e) => setSearchOptionA2(e.target.value)}
                onKeyPress={enterKeyEventOnSearch}
              />
              <InputBase
                type="search"
                disabled={isLoading}
                placeholder="option3"
                sx={{ flexBasis: "25%" }}
                value={searchOptionA3}
                onChange={(e) => setSearchOptionA3(e.target.value)}
                onKeyPress={enterKeyEventOnSearch}
              />
            </Box>
            <Box sx={{ display: "flex", width: "100%", my: 1, gap: 0.5 }}>
              <Box
                sx={{
                  backgroundColor: "var(--accent, #755139)",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  color: "white",
                  fontWeight: 700,
                  borderRadius: 2,
                  p: 0.5,
                  width: "57px",
                  mr: 0.5,
                }}
              >
                OR
              </Box>
              <InputBase
                type="search"
                disabled={isLoading}
                placeholder="option1"
                sx={{ flexBasis: "25%" }}
                value={searchOptionO1}
                onChange={(e) => setSearchOptionO1(e.target.value)}
                onKeyPress={enterKeyEventOnSearch}
              />
              <InputBase
                type="search"
                disabled={isLoading}
                placeholder="option2"
                sx={{ flexBasis: "25%" }}
                value={searchOptionO2}
                onChange={(e) => setSearchOptionO2(e.target.value)}
                onKeyPress={enterKeyEventOnSearch}
              />
              <InputBase
                type="search"
                disabled={isLoading}
                placeholder="option3"
                sx={{ flexBasis: "25%" }}
                value={searchOptionO3}
                onChange={(e) => setSearchOptionO3(e.target.value)}
                onKeyPress={enterKeyEventOnSearch}
              />
            </Box>
            <Box sx={{ display: "flex", width: "100%", my: 1, gap: 1 }}>
              <Box
                sx={{
                  backgroundColor: "var(--accent, #755139)",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  color: "white",
                  fontWeight: 700,
                  borderRadius: 2,
                  p: 0.5,
                  width: "57px",
                }}
              >
                Age
              </Box>
              <InputBase
                type="search"
                disabled={isLoading}
                placeholder="age"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                onKeyPress={enterKeyEventOnSearch}
                sx={{ flex: 1 }}
              />
            </Box>
            <Box sx={{ display: "flex", width: "100%", my: 1, gap: 1 }}>
              <Box
                sx={{
                  backgroundColor: "var(--accent, #755139)",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  color: "white",
                  fontWeight: 700,
                  borderRadius: 2,
                  p: 0.5,
                  width: "58px",
                }}
              >
                글쓴이
              </Box>
              <InputBase
                type="search"
                disabled={isLoading}
                placeholder="writer"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                onKeyPress={enterKeyEventOnSearch}
                sx={{ flex: 1 }}
              />
              <Button
                variant="contained"
                disabled={checkIsEmptyInput()}
                onClick={handleDeleteAllInput}
                sx={{
                  display: "flex",
                  bgcolor: "var(--accent, #755139)",
                  ":active": { bgcolor: "var(--accent, #755139)" },
                  ":hover": { bgcolor: "var(--accent, #755139)" },
                }}
              >
                입력 지우기
              </Button>
            </Box>
            <Box sx={{ display: "flex", width: "100%", my: 1, gap: 1 }}>
              <Box
                sx={{
                  backgroundColor: "var(--accent, #755139)",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  color: "white",
                  fontWeight: 700,
                  borderRadius: 2,
                  p: 0.5,
                  width: "58px",
                }}
              >
                제외
              </Box>
              <InputBase
                type="search"
                disabled={isLoading}
                placeholder="except"
                value={notWord}
                onChange={(e) => setNotWord(e.target.value)}
                onKeyPress={enterKeyEventOnSearch}
                sx={{ flex: 1 }}
              />
              <Button
                variant="contained"
                disabled={isLoading}
                sx={{
                  bgcolor: "var(--accent, #755139)",
                  ":active": { bgcolor: "var(--accent, #755139)" },
                  ":hover": { bgcolor: "var(--accent, #755139)" },
                }}
                onClick={() => setIsOtherSearch(!isOtherSearch)}
              >
                {isOtherSearch ? "리뷰 검색기" : "기타 리뷰 검색기"}
              </Button>
            </Box>
            <Button
              type="button"
              size="small"
              onClick={() => setIsOpenGalleryOptions((prev) => !prev)}
              sx={{
                mt: 1,
                width: "100%",
                justifyContent: "space-between",
                color: "var(--accent, #755139)",
                borderColor: "var(--accent, #755139)",
                fontSize: "0.8rem",
              }}
              variant="outlined"
            >
              <span>갤러리 선택</span>
              <span>
                {isOtherSearch
                  ? selectedGallIds.size === ALL_OTHER_GALL_IDS.length
                    ? "전체"
                    : `${selectedGallIds.size}개 선택`
                  : selectedLiquorGallId
                    ? LIQUOR_GALL_NAME_MAP[selectedLiquorGallId]
                    : "대표 리뷰"}
                {isOpenGalleryOptions ? " ▲" : " ▼"}
              </span>
            </Button>
            {!isOtherSearch && isOpenGalleryOptions && (
              <Box sx={{ display: "flex", width: "100%", mt: 1, mb: 0, gap: 1.5, alignItems: "center" }}>
                <Box
                  sx={{
                    backgroundColor: "var(--accent, #755139)",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    alignSelf: "flex-start",
                    color: "white",
                    fontWeight: 700,
                    borderRadius: 2,
                    p: 0.5,
                    pb: 0,
                    width: "58px",
                    flexShrink: 0,
                    fontSize: "0.875rem",
                  }}
                >
                  갤러리
                </Box>
                <Box sx={{
                  display: { xs: "grid", sm: "flex" },
                  gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", sm: "none" },
                  flexWrap: "wrap",
                  alignItems: "center",
                  flex: 1,
                  width: "100%",
                }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={selectedLiquorGallId === ""}
                        onChange={() => setSelectedLiquorGallId("")}
                        sx={{ color: "var(--accent, #755139)", "&.Mui-checked": { color: "var(--accent, #755139)" }, py: 0, px: "2px" }}
                      />
                    }
                    label="대표 리뷰"
                    sx={{ mr: 1.5, "& .MuiFormControlLabel-label": { fontSize: "0.8rem", fontWeight: 700 } }}
                  />
                  {Object.entries(LIQUOR_GALL_NAME_MAP).map(([gallId, gallName]) => (
                    <FormControlLabel
                      key={gallId}
                      control={
                        <Checkbox
                          size="small"
                          checked={selectedLiquorGallId === gallId}
                          onChange={() => setSelectedLiquorGallId(gallId)}
                          sx={{ color: "var(--accent, #755139)", "&.Mui-checked": { color: "var(--accent, #755139)" }, py: 0, px: "2px" }}
                        />
                      }
                      label={gallName}
                      sx={{ mr: 1.5, "& .MuiFormControlLabel-label": { fontSize: "0.8rem" } }}
                    />
                  ))}
                </Box>
              </Box>
            )}
            {isOtherSearch && isOpenGalleryOptions && (
              <Box sx={{ display: "flex", width: "100%", mt: 1, mb: 0, gap: 1.5, alignItems: "center" }}>
                <Box
                  sx={{
                    backgroundColor: "var(--accent, #755139)",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    alignSelf: "flex-start",
                    color: "white",
                    fontWeight: 700,
                    borderRadius: 2,
                    p: 0.5,
                    pb: 0,
                    width: "58px",
                    flexShrink: 0,
                    fontSize: "0.875rem",
                  }}
                >
                  갤러리
                </Box>
                <Box sx={{
                  display: { xs: "grid", sm: "flex" },
                  gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", sm: "none" },
                  flexWrap: "wrap",
                  alignItems: "center",
                  flex: 1,
                  width: "100%",
                }}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={selectedGallIds.size === ALL_OTHER_GALL_IDS.length}
                        indeterminate={selectedGallIds.size > 0 && selectedGallIds.size < ALL_OTHER_GALL_IDS.length}
                        onChange={() =>
                          setSelectedGallIds(
                            selectedGallIds.size === ALL_OTHER_GALL_IDS.length
                              ? new Set()
                              : new Set(ALL_OTHER_GALL_IDS)
                          )
                        }
                        sx={{ color: "var(--accent, #755139)", "&.Mui-checked, &.MuiCheckbox-indeterminate": { color: "var(--accent, #755139)" }, py: 0, px: "2px" }}
                      />
                    }
                    label="전체"
                    sx={{ mr: 1.5, "& .MuiFormControlLabel-label": { fontSize: "0.8rem", fontWeight: 700 } }}
                  />
                  {ALL_OTHER_GALL_IDS.map((gallId) => (
                    <FormControlLabel
                      key={gallId}
                      control={
                        <Checkbox
                          size="small"
                          checked={selectedGallIds.has(gallId)}
                          onChange={() =>
                            setSelectedGallIds((prev) => {
                              const next = new Set(prev);
                              if (next.has(gallId)) next.delete(gallId);
                              else next.add(gallId);
                              return next;
                            })
                          }
                          sx={{ color: "var(--accent, #755139)", "&.Mui-checked": { color: "var(--accent, #755139)" }, py: 0, px: "2px" }}
                        />
                      }
                      label={GALL_NAME_MAP[gallId]}
                      sx={{ mr: 1.5, "& .MuiFormControlLabel-label": { fontSize: "0.8rem" } }}
                    />
                  ))}
                </Box>
              </Box>
            )}
            <Button
              size="small"
              disabled={isLoading}
              aria-label="detail search"
              onClick={onSearch}
              sx={{
                mt: 1,
                mb: 1,
                width: "100%",
                bgcolor: "var(--accent, #755139)",
                color: "white",
                height: "36px",
                fontWeight: 700,

                ":active": {
                  bgcolor: "var(--accent, #755139)",
                },
                ":hover": {
                  bgcolor: "var(--accent, #755139)",
                },
                ":disabled": {
                  opacity: 0.8,
                },
              }}
            >
              <Typography
                variant="body1"
                sx={{
                  fontWeight: 700,
                  color: "white",
                  px: 1,
                }}
              >
                상세 검색하기
              </Typography>
              <SearchIcon />
            </Button>
          </Box>
        </Paper>
      </Box>
      
      {displayedPage===0 && isFetching && (
      <Box sx={{ display: isFetching ? "block" : "none", mt: "5vh" }}>
          <CustomLoading isLoading={isFetching} />
        </Box>)  }
        

      {!isInitialLoading && isSearchButtonClicked?  (

        <>
          <Box
            sx={{
              flex:
                data.length === 0 ? "0 0 auto" : { xs: "0 1 auto", md: 1 },
              minHeight: 0,
              display: "flex",
              flexDirection: "column",
              width: { xs: "90vw", sm: "95vw", md: "100%" },
              maxWidth: "680px",
              mb: { xs: "5vw", sm: "2.5vw", md: 3 },
            }}
          >
            <Box
              sx={{
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                mx: { xs: 0.5, sm: 2 },
              }}
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                {`검색 결과 [총 ${totalElements}개]`}
              </Typography>
              <DropDownOption
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as SortOptionType)}
                optionList={[
                  { value: "최신순", content: "최신순" },
                  { value: "추천순", content: "추천순" },
                  { value: "댓글순", content: "댓글순" },
                ]}
              />
            </Box>

            <Box
              sx={{
                flex:
                  data.length === 0
                    ? "0 0 auto"
                    : { xs: "0 1 auto", md: 1 },
                minHeight: 0,
                display: "flex",
                flexDirection: "column",
                backgroundColor: "white",
                borderRadius: 1.5,
                width: "100%",
                maxWidth: "680px",
                overflow: "hidden",
                pb: data.length === 0 ? 0 : 1,
              }}
            >
              <Grid
                container
                id="list label"
                sx={{
                  flexShrink: 0,
                  display: "flex",
                  fontSize: "15px",
                  fontWeight: 700,
                  width: "100%",
                  textAlign: "center",
                  py: data.length === 0 ? 0.5 : 1,
                  borderBottom: "1px solid lightgray",
                }}
              >
                <Grid item xs={8.5}>
                  제목
                </Grid>
                <Grid item xs={1}>
                  추천
                </Grid>
                <Grid item xs={2.5} sx={{ whiteSpace: "nowrap" }}>
                  작성일
                </Grid>
              </Grid>

              <Box
                ref={boxRef}
                sx={{
                  flex:
                    data.length === 0
                      ? "0 0 auto"
                      : { xs: "0 1 auto", md: 1 },
                  minHeight: 0,
                  height: {
                    xs: "auto",
                    md:
                      data.length === 0
                        ? "auto"
                        : "calc(var(--content-height, 100dvh) - 464px)",
                  },
                  maxHeight:
                    data.length === 0
                      ? "none"
                      : {
                          xs: isOpenSearchTools
                            ? isOtherSearch
                              ? "max(160px, calc(var(--content-height, 100dvh) - 512px))"
                              : "max(180px, calc(var(--content-height, 100dvh) - 432px))"
                            : "max(220px, calc(var(--content-height, 100dvh) - 272px))",
                          md: "calc(var(--content-height, 100dvh) - 464px)",
                        },
                  transition: ".5s",
                  boxSizing: "border-box",
                  overflowY: "auto",
                  overflowX: "hidden",
                  p: data.length === 0 ? 1 : "6px",

                  "&::-webkit-scrollbar": {
                    width: "6px",
                    backgroundColor: "lightgray",
                  },
                  "&::-webkit-scrollbar-thumb": {
                    backgroundColor: "gray",
                    borderRadius: "20px",
                  },
                }}
              >
              {data?.length !== 0 &&
                data
                  .sort((a, b) => {
                    let A, B;
                    switch (sortOption) {
                      case "최신순":
                        A = a.postDate;
                        B = b.postDate;
                        break;
                      case "댓글순":
                        A = a.reply;
                        B = b.reply;
                        break;
                      case "추천순":
                        A = a.recommend;
                        B = b.recommend;
                        break;
                    }

                    return A > B ? -1 : 1;
                  })
                  .slice(0, displayedPost)
                  .map((item: SearchType) => (
                    <Box key={item.id}>
                      <ListItemButton
                        title={item.title}
                        sx={{
                          p: 0.5,
                          backgroundColor: visitedPostList.includes(item.id)
                            ? "var(--accent, #755139)"
                            : "white",
                          color: visitedPostList.includes(item.id)
                            ? "white"
                            : "black",
                          opacity: visitedPostList.includes(item.id)
                            ? recentlyVisitedPost === item.id
                              ? 1
                              : 0.7
                            : 1,

                          ":hover": {
                            backgroundColor: visitedPostList.includes(item.id)
                              ? "var(--accent, #755139)"
                              : "white",
                          },
                        }}
                        onClick={() => {
                          window.open(
                            isMobile
                              ? `https://m.dcinside.com/board/${item.gallId}/${item.id}`
                              : BASE_URL + item.gallId + "&no=" + item.id,
                            "_blank"
                          );
                          addVisitedList(item.id);
                          setRecentlyVisitedPost(item.id);
                        }}
                      >
                        <Grid container>
                          <Grid
                            item
                            xs={8.5}
                            sx={{
                              display: "-webkit-box",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                              overflowWrap: "anywhere",
                            }}
                          >
                            <Typography variant="subtitle2">{`${item.title} ${
                              item.reply !== 0 ? `(${item.reply})` : ""
                            }`}</Typography>
                          </Grid>
                          <Grid item xs={1.5}>
                            <Typography
                              variant="subtitle2"
                              sx={{ px: 1, textAlign: "center" }}
                            >
                              {item.recommend}
                            </Typography>
                          </Grid>
                          <Grid
                            item
                            xs={2}
                            sx={{ whiteSpace: "nowrap", textAlign: "center" }}
                          >
                            <Typography variant="subtitle2">
                              {convertMilliToDay(item.postDate)}
                            </Typography>
                          </Grid>
                        </Grid>
                      </ListItemButton>
                      <Divider />
                    </Box>
                  ))}
                {totalElements>0 && hasMoreData && (
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      cursor: "pointer",
                      height: "30px",
                      ":hover": { opacity: 0.5 },
                    }}
                    onClick={handleLoadMore} // 다음 페이지 요청}
                  >
                    {`더보기 (${data.length}/${totalElements})`}
                  </Box>
                )
              }
              {!isFetching && data.length === 0 && (
                <Box
                  sx={{
                    width: "100%",
                    textAlign: "center",
                    fontSize: "14px",
                    lineHeight: 1.5,
                  }}
                >
                  검색 결과가 없습니다.
                </Box>
              )}
              </Box>

            </Box>
          </Box>
        </>
      ) : null}
    </Box>
  );
};

export default SearchBox;
