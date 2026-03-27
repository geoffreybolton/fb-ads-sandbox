import React, {
  ChangeEvent,
  FC,
  useEffect,
  useRef,
  KeyboardEvent,
} from "react";
import { X } from "lucide-react";

import DrawerAvtar from "@/assets/images/DrawerAvtar.png";
import Image from "next/image";
import { Type } from "lucide-react";
import Link from "next/link";
import Location from "@/assets/images/location (1).png";

import { Building2, LogOut, Plus, ChevronDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Company {
  id: string;
  name: string;
  role: string;
}

interface GooglePrediction {
  description: string;
}
interface GoogleAutocompleteService {
  getPlacePredictions: (
    options: object,
    callback: (predictions: GooglePrediction[]) => void
  ) => void;
}

interface GoogleWindow extends Window {
  google?: any;
  initGoogleMaps?: () => void;
}

declare let window: GoogleWindow;

interface DrawerProps {
  setIsOpen?: (isOpen: boolean) => void;
  isOpen: boolean;
  onSignOut: () => void;
}

const DrawerDashBoard: FC<DrawerProps> = ({
  isOpen,
  setIsOpen = () => {},
  onSignOut,
}) => {
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [inputValue, setInputValue] = useState(
    "Michigan Central, 15th Street, Detroit, MI, USA"
  );
  const [dropdownItems, setDropdownItems] = useState<string[]>([]);
  const [showAutoDropdown, setShowAutoDropdown] = useState(false);
  const [showManualDropdown, setShowManualDropdown] = useState(false);
  const [showEnterManually, setShowEnterManually] = useState(false);
  const [manualInputValue, setManualInputValue] = useState("");
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualDropdownItems, setManualDropdownItems] = useState<string[]>([]);
  const autoCompleteRef = useRef<HTMLInputElement>(null);
  const autocompleteServiceRef = useRef<GoogleAutocompleteService | null>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const [selectedValue, setSelectedValue] = useState("");
  const [selectedManualValue, setSelectedManualValue] = useState("");
  const [suite, setSuite] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [city, setCity] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [zip, setZip] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("United States");
  const [isSelectedBusinessAddress, setIsSelectedBusinessAddress] =
    useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const loadScript = (url: string, callback: () => void) => {
      const script = document.createElement("script");
      script.type = "text/javascript";
      script.onload = callback;
      script.src = url;
      document.getElementsByTagName("head")[0].appendChild(script);

      return () => {
        document.getElementsByTagName("head")[0].removeChild(script);
      };
    };

    const handleScriptLoad = () => {
      if (window.google) {
        autocompleteServiceRef.current =
          new window.google.maps.places.AutocompleteService();
      }
    };

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      loadScript(
        `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_GOOGLE_MAP_KEY}&libraries=places&callback=initGoogleMaps`,
        handleScriptLoad
      );
    }, 500); // 500ms delay

    window.initGoogleMaps = handleScriptLoad;

    return () => {
      // Cleanup callback function
      delete window.initGoogleMaps;
    };
  }, []);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setInputValue(event.target.value);
    if (event.target.value) {
      setShowEnterManually(true);
      if (autocompleteServiceRef.current) {
        autocompleteServiceRef.current.getPlacePredictions(
          {
            input: event.target.value,
            types: ["establishment"],
          },
          (predictions) => {
            const items = predictions?.map((item) => item.description) || [];
            setDropdownItems(items);
            setShowAutoDropdown(items.length > 0);
          }
        );
      }
    } else {
      setDropdownItems([]);
      setShowAutoDropdown(false);
      setShowEnterManually(false);
    }

    // If the manual dropdown is open, close it.
    if (manualDropdownItems.length > 0) {
      setManualDropdownItems([]);
      setShowManualInput(false);
      setShowManualDropdown(false);
    }
  };

  const handleEnterManuallyClick = () => {
    setInputValue("");
    setManualInputValue("");
    setShowEnterManually(false);
    setShowAutoDropdown(false); // closes the auto dropdown
    setShowManualInput(true); // opens the manual input field
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      setShowAutoDropdown(false);
      setShowManualDropdown(false);
    }
  };

  const handleDropdownItemClick = (item: string) => {
    setInputValue(item);
    setSelectedValue(item);
    setShowManualInput(false);
    setShowAutoDropdown(false);
  };

  const handleSuiteChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSuite(event.target.value);
  };

  const handleCityChange = (event: ChangeEvent<HTMLInputElement>) => {
    setCity(event.target.value);
  };
  const handleStateChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSelectedState(event.target.value);
  };
  const handleZipChange = (event: ChangeEvent<HTMLInputElement>) => {
    setZip(event.target.value);
  };
  const handleCountryChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setSelectedCountry(event.target.value);
  };

  const handleContinueClick = async () => {
    const contextValue = showManualInput
      ? `${manualInputValue} ${suite}, ${city}, ${selectedState}, ${selectedCountry}`
      : selectedValue;
    setInputValue(contextValue);

    console.log("contextValue", contextValue);
  };

  return (
    <>
      <div
        style={{ height: "100%" }}
        className={`${
          isOpen
            ? "border rounded-tr-lg rounded-br-lg  border-[#631363] duration-400 ease-in-out absolute z-40 top-0 md:right-0 left-0 md:left-auto shadow-sm w-60 lg:w-64 max-h-screen overflow-y-auto"
            : "hidden w-0 transition-transform duration-200 custom-scroll ease-in-out -translate-x-full"
        }`}>
        <div
          className={`${isOpen && "bg-[#f4f4f4]  shadow-md h-full rounded-tr-lg lg:rounded-tr-none lg:rounded-br-none rounded-br-lg w-full"} md:overflow-y-hidden sm:overflow-y-scroll `}>
          <div className="h-[85px] 2xl:h-[113px] w-full text-white">
            <div className="w-full cursor-pointer flex justify-end px-4 pt-4">
              <X color="#6D6D6D" onClick={() => setIsOpen(false)} />
            </div>
            <div className="flex pb-10 px-4 h-full justify-end pr-10 items-center">
              <div className="h-[42px] w-[42px] rounded-full border-none">
                <Image
                  alt=""
                  width={100}
                  height={100}
                  quality={100}
                  src={DrawerAvtar}
                />
              </div>
              <div className="ml-[20px] text-[#6D6D6D]">
                <h5 className="text-[16px] lg:text-[22px] whitespace-nowrap font-bold">
                  Owner Name
                </h5>
                <div
                  className="md:hidden text-[#6D6D6D] flex text-xs cursor-pointer items-center gap-2"
                  onClick={() => setIsDrawerOpen(!isDrawerOpen)}>
                  HubSpark
                  {/* <ChevronDown className="w-3 h-3" /> */}
                </div>
                <div className="relative bg-[#f4f4f4] hidden md:block">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        className="w-fit h-fit text-[#6d6d6d] text-xs lg:text-[18px] font-normal ">
                        HubSpark
                      </Button>
                    </PopoverTrigger>
                  </Popover>
                </div>
              </div>
            </div>
          </div>
          <div className="relative px-[18px] h-[80%] md:h-[100%] lg:h-[100%] overflow-y-hidden  ">
            <div className="h-[100%] md:h-[90%] lg:h-[90%] custom-scroll flex flex-col gap-2 bg-[#f4f4f4] overflow-y-auto pb-[20px] lg:pb-[100px]">
              <Link href={"/citations-builder"}>
                <div className="mt-[18px] flex items-center ">
                  <span className="min-w-[36px]">
                    {
                      <svg
                        fill="#631363"
                        height="28px"
                        width="26px"
                        version="1.1"
                        id="Capa_1"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 297 297">
                        <path
                          d="M148.5,0C87.43,0,37.747,49.703,37.747,110.797c0,91.026,99.729,179.905,103.976,183.645
	c1.936,1.705,4.356,2.559,6.777,2.559c2.421,0,4.841-0.853,6.778-2.559c4.245-3.739,103.975-92.618,103.975-183.645
	C259.253,49.703,209.57,0,148.5,0z M148.5,79.693c16.964,0,30.765,13.953,30.765,31.104c0,17.151-13.801,31.104-30.765,31.104
	c-16.964,0-30.765-13.953-30.765-31.104C117.735,93.646,131.536,79.693,148.5,79.693z"
                        />
                      </svg>
                    }
                  </span>
                  <span className="ml-[8px] whitespace-nowrap text-darkSilverColor text-[16px] lg:text-[22px] font-bold">
                    Citation Builder
                  </span>
                </div>
              </Link>
              <Link href={"/phone-number"}>
                <div className="flex items-center ">
                  <span className="min-w-[36px]">
                    {
                      <svg
                        width="22"
                        height="30"
                        viewBox="0 0 11 15"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg">
                        <mask
                          id="mask0_1_6204"
                          maskUnits="userSpaceOnUse"
                          x="0"
                          y="0"
                          width="11"
                          height="15">
                          <path
                            d="M10.3997 0.399658H0.0996094V14.7996H10.3997V0.399658Z"
                            fill="white"
                          />
                        </mask>
                        <g mask="url(#mask0_1_6204)">
                          <path
                            d="M1.79959 10.5994C2.79959 12.1994 4.09968 13.5996 5.39968 14.2996C5.99968 14.5996 6.79966 14.8995 7.49966 14.6995C7.59966 14.6995 7.79968 14.5998 7.89968 14.4998L8.59964 14.0994C8.89964 13.8994 9.09968 13.4995 8.89968 13.1995L7.69961 11.1995C7.49961 10.8995 7.09961 10.7997 6.69961 10.8997L5.79959 11.3997C5.69959 11.4997 5.59966 11.3996 5.49966 11.2996L2.89968 6.99976C2.79968 6.89976 2.89966 6.79956 2.99966 6.79956C3.29966 6.59956 3.59968 6.49956 3.89968 6.29956C4.29968 6.09956 4.39961 5.69956 4.19961 5.29956L2.99966 3.39966C2.79966 3.09966 2.29966 2.99937 1.99966 3.09937L1.29959 3.49976C0.999587 3.59976 0.899611 3.79937 0.699611 4.09937C0.399611 4.49937 0.299587 5.09946 0.299587 5.69946C0.0995867 7.19946 0.799587 8.99936 1.79959 10.5994ZM4.69961 6.59937L6.99966 5.39966C7.89966 5.49966 8.79966 5.19946 9.49966 4.69946C10.6997 3.69946 10.6997 2.09937 9.49966 1.09937C8.29966 0.0993652 6.39964 0.0993652 5.09964 1.09937C3.79964 2.09937 3.89961 3.79946 5.19961 4.69946L4.69961 6.59937ZM8.29959 3.39966C8.29959 3.19966 8.49961 3.09937 8.69961 3.09937C8.89961 3.09937 9.09964 3.29966 9.09964 3.39966C9.09964 3.59966 8.89961 3.69946 8.69961 3.69946C8.39961 3.69946 8.29959 3.59966 8.29959 3.39966ZM6.99966 3.39966C6.99966 3.19966 7.19968 3.09937 7.39968 3.09937C7.59968 3.09937 7.79959 3.29966 7.79959 3.39966C7.79959 3.59966 7.59968 3.69946 7.39968 3.69946C7.19968 3.69946 6.99966 3.59966 6.99966 3.39966ZM6.09964 2.99976C6.29964 2.99976 6.49966 3.19956 6.49966 3.29956C6.49966 3.49956 6.29964 3.59937 6.09964 3.59937C5.89964 3.59937 5.69961 3.39956 5.69961 3.29956C5.69961 3.19956 5.89964 2.99976 6.09964 2.99976Z"
                            fill="#631363"
                          />
                        </g>
                        <path
                          d="M6.09961 3.79956C6.32052 3.79956 6.49963 3.62057 6.49963 3.39966C6.49963 3.17874 6.32052 2.99976 6.09961 2.99976C5.8787 2.99976 5.69958 3.17874 5.69958 3.39966C5.69958 3.62057 5.8787 3.79956 6.09961 3.79956Z"
                          fill="#F4F4F4"
                        />
                        <path
                          d="M7.39966 3.79956C7.62057 3.79956 7.79956 3.62057 7.79956 3.39966C7.79956 3.17874 7.62057 2.99976 7.39966 2.99976C7.17874 2.99976 6.99963 3.17874 6.99963 3.39966C6.99963 3.62057 7.17874 3.79956 7.39966 3.79956Z"
                          fill="#F4F4F4"
                        />
                        <path
                          d="M8.59961 3.79956C8.82052 3.79956 8.99963 3.62057 8.99963 3.39966C8.99963 3.17874 8.82052 2.99976 8.59961 2.99976C8.3787 2.99976 8.19958 3.17874 8.19958 3.39966C8.19958 3.62057 8.3787 3.79956 8.59961 3.79956Z"
                          fill="#F4F4F4"
                        />
                      </svg>
                    }
                  </span>
                  <span className="ml-[8px] text-darkSilverColor text-[16px] lg:text-[22px] font-bold">
                    Phone Numbers
                  </span>
                </div>
              </Link>
              <Link href={"/review-request-settings"}>
                <div className="mt-[7px] flex items-center ">
                  <span className="min-w-[36px]">
                    {
                      <svg
                        width="28"
                        height="26"
                        viewBox="0 0 11 12"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg">
                        <path
                          d="M10.4999 0.699982C10.4999 0.599982 10.4997 0.399994 10.2997 0.399994C10.1997 0.399994 10.1995 0.399994 10.0995 0.399994L0.499884 5.5C0.199884 5.7 -0.00040897 6.09999 0.199591 6.39999C0.299591 6.49999 0.299786 6.59998 0.399786 6.69998L2.49988 8.10001H2.59949L8.29969 3C8.29969 3 8.39988 3 8.49988 3C8.49988 3 8.49988 3.09998 8.49988 3.19998L3.89979 8.89999C3.89979 8.99999 3.89979 9.00001 3.89979 9.10001L6.89979 11C7.19979 11.2 7.59969 11.1 7.79969 10.8C7.79969 10.7 7.89979 10.7 7.89979 10.6L10.4999 0.699982Z"
                          fill="#631363"
                        />
                      </svg>
                    }
                  </span>
                  <span className="ml-[8px] text-darkSilverColor whitespace-nowrap text-[16px] lg:text-[22px] font-bold">
                    Review Request
                  </span>
                </div>
              </Link>
              <Link href={"/Onboarding-Campaign-TCR"}>
                <div className="mt-[7px] flex  items-center">
                  <span className="min-w-[36px]">
                    <svg
                      width="28"
                      height="26"
                      viewBox="0 0 28 26"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg">
                      <path
                        d="M27.6003 11.3C27.6003 5.30005 21.5004 0.5 14.0004 0.5C6.50037 0.5 0.400391 5.30005 0.400391 11.3C0.400391 17.3 6.50037 22.1 14.0004 22.1C15.8004 22.1 17.6004 21.8 19.3004 21.3L27.4004 25.8L25.4004 17.2C26.8004 15.6 27.5003 13.5 27.6003 11.3ZM7.30042 13.5C6.10042 13.5 5.10034 12.5 5.10034 11.3C5.10034 10.1 6.10042 9.09998 7.30042 9.09998C8.50041 9.09998 9.50037 10.1 9.50037 11.3C9.50037 12.4 8.50041 13.5 7.30042 13.5ZM14.1003 13.5C12.9003 13.5 11.9004 12.5 11.9004 11.3C11.9004 10.1 12.9003 9.09998 14.1003 9.09998C15.3003 9.09998 16.3004 10.1 16.3004 11.3C16.4004 12.4 15.4003 13.5 14.1003 13.5ZM20.8004 13.5C19.6004 13.5 18.6003 12.5 18.6003 11.3C18.6003 10.1 19.6004 9.09998 20.8004 9.09998C22.0004 9.09998 23.0004 10.1 23.0004 11.3C23.0004 12.4 22.0004 13.5 20.8004 13.5Z"
                        fill="#631363"
                      />
                    </svg>
                  </span>

                  <span className="ml-[8px] text-darkSilverColor text-[16px] lg:text-[22px] font-bold">
                    Texting Config
                  </span>
                </div>
              </Link>
              <div className="mt-[7px] flex items-center">
                <span className="min-w-[36px]">
                  <svg
                    width="32"
                    height="31"
                    viewBox="0 0 32 31"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M31.6683 19.3844C31.4555 18.7459 31.2427 18.1075 31.0299 17.6818C31.2427 16.8306 31.2427 16.1921 31.2427 15.3409C31.2427 7.04112 24.6454 0.231056 16.3457 0.231056C8.0459 0.231056 1.44865 7.04112 1.44865 15.3409C1.44865 16.1921 1.44873 17.0434 1.66154 17.6818C1.44873 18.1075 1.23581 18.7459 1.02299 19.3844C0.597365 20.2356 0.810258 24.9175 1.23589 25.556C2.08715 26.6201 4.21529 27.6841 5.49218 27.6841C5.70499 27.897 5.91778 27.8969 6.1306 27.8969C6.55622 27.8969 6.98191 27.4713 6.98191 27.0457L6.1306 18.7459C6.1306 18.3203 5.70491 17.8947 5.27929 18.1075C5.06647 18.1075 4.85376 18.3203 4.85376 18.3203H4.64087C4.21524 18.3203 3.57677 17.8947 3.15114 17.2562C3.15114 16.6178 2.93838 15.9793 2.93838 15.1281C2.93838 7.67957 8.89716 2.57201 16.3457 2.57201C23.7942 2.57201 29.753 7.67957 29.753 15.1281C29.753 15.7665 29.753 16.6178 29.5402 17.2562C29.3274 17.6819 28.689 18.3203 28.2634 18.3203H28.0505C27.8377 18.1075 27.8376 18.1075 27.6248 18.1075C27.1992 18.1075 26.7736 18.3203 26.7736 18.7459L25.9223 27.0457C25.9223 27.4713 26.1352 27.8969 26.7736 27.8969C26.9865 27.8969 27.1992 27.897 27.4121 27.6841C28.6889 27.4713 31.0299 26.6201 31.6683 25.556C31.6683 24.9175 31.8812 20.2356 31.6683 19.3844Z"
                      fill="#631363"
                    />
                    <path
                      d="M30.8168 22.3638C29.9656 21.7253 29.54 22.3638 29.54 22.3638C29.1144 23.215 26.3478 27.0457 20.389 28.7482C19.9634 28.3226 19.1121 27.8969 18.2608 27.8969C16.984 27.8969 15.9198 28.5354 15.9198 29.3866C15.9198 30.2379 16.984 30.8763 18.2608 30.8763C19.5377 30.8763 20.6017 30.2379 20.6017 29.3866C22.9427 28.7482 28.0502 26.8329 30.8168 22.3638Z"
                      fill="#631363"
                    />
                  </svg>
                </span>
                <span className="ml-[8px] cursor-pointer text-darkSilverColor text-[16px] lg:text-[22px] font-bold">
                  Support
                </span>
              </div>
              <Link href={"/general-settings"}>
                <div className="mt-[7px] flex items-center">
                  <span className="min-w-[36px]">
                    <svg
                      width="29"
                      height="29"
                      viewBox="0 0 29 29"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg">
                      <path
                        d="M15.4098 28.2516H13.0689C12.2177 28.2516 11.3664 27.4004 11.3664 26.5491V24.421C10.728 24.2082 9.87674 23.9954 9.23829 23.5697L7.74856 25.0594C7.11012 25.6979 6.04597 25.6979 5.40753 25.0594L3.70504 23.3569C3.27941 22.9313 3.27938 22.5057 3.27938 22.08C3.27938 21.6544 3.49222 21.2288 3.70504 20.8031L5.19476 19.3134C4.76913 18.675 4.55627 18.0366 4.34345 17.1853H2.21531C1.36405 17.1853 0.512817 16.334 0.512817 15.4828V13.3546C0.512817 12.929 0.725658 12.5034 0.938473 12.0778C1.3641 11.6521 1.78968 11.6521 2.21531 11.6521H4.34345C4.55627 11.0137 4.76913 10.1624 5.19476 9.52396L3.70504 8.03427C3.06659 7.39582 3.06659 6.33177 3.70504 5.69333L5.40753 3.9908C6.04597 3.35236 7.11012 3.35236 7.74856 3.9908L9.23829 5.4805C9.87674 5.05487 10.728 4.84207 11.3664 4.62925V2.50111C11.3664 1.64985 12.2177 0.798584 13.0689 0.798584H15.4098C16.2611 0.798584 17.1123 1.64985 17.1123 2.50111V4.62925C17.7508 4.84207 18.602 5.05487 19.2405 5.4805L20.7302 3.9908C21.3686 3.35236 22.4328 3.35236 23.0712 3.9908L24.7737 5.69333C25.1994 6.11895 25.1994 6.54456 25.1994 6.97019C25.1994 7.39582 24.9865 7.82146 24.7737 8.24709L23.284 9.73679C23.7096 10.3752 23.9225 11.2265 24.1353 11.8649H26.2635C27.1147 11.8649 27.9659 12.7162 27.9659 13.5675V15.9084C27.9659 16.334 27.7531 16.7597 27.5403 17.1853C27.1147 17.6109 26.6891 17.6109 26.2635 17.6109H24.1353C23.9225 18.2494 23.7096 19.1006 23.284 19.7391L24.7737 21.2288C25.4122 21.8672 25.4122 22.9313 24.7737 23.5697L23.0712 25.2723C22.4328 25.9107 21.3686 25.9107 20.7302 25.2723L19.2405 23.7826C18.602 24.2082 17.7508 24.421 17.1123 24.6338V26.762C17.1123 27.4004 16.2611 28.2516 15.4098 28.2516ZM9.0254 22.2928C10.0895 22.7185 10.9407 23.1441 11.792 23.3569C12.0048 23.3569 12.2176 23.5697 12.2176 23.9954V26.5491C12.2176 26.7619 12.4304 27.1876 12.856 27.1876H15.1971C15.4099 27.1876 15.8355 26.9748 15.8355 26.5491V23.9954C15.8355 23.7825 16.0483 23.5697 16.2611 23.3569C17.1124 23.1441 18.1765 22.7185 18.8149 22.2928C19.0278 22.08 19.2406 22.2928 19.4534 22.2928L21.3686 24.2082C21.5814 24.421 22.0071 24.421 22.2199 24.2082L23.9224 22.5057C24.1352 22.2928 24.1352 21.8672 23.9224 21.6544L22.0072 19.7391C21.7944 19.5263 21.7944 19.3134 22.0072 19.1006C22.4328 18.2494 22.8584 17.3981 23.0712 16.5468C23.0712 16.334 23.284 16.1212 23.7097 16.1212H26.2635C26.4763 16.1212 26.4762 16.1212 26.689 15.9084C26.9018 15.6956 26.9019 15.6956 26.9019 15.4828V13.1418C26.9019 12.929 26.6891 12.5034 26.2635 12.5034H23.7097C23.4968 12.5034 23.2841 12.2906 23.0712 12.0778C22.8584 11.2265 22.4328 10.1624 22.0072 9.52396C21.7944 9.31115 22.0072 9.09836 22.0072 8.88554L23.9224 6.97019C24.1352 6.75738 24.1353 6.75739 24.1353 6.54457C24.1353 6.33176 24.1352 6.33176 23.9224 6.11895L22.2199 4.41643C22.0071 4.20361 21.5814 4.20361 21.3686 4.41643L19.4534 6.33174C19.2406 6.54456 19.0278 6.54456 18.8149 6.33174C17.9637 5.90611 17.1124 5.48048 16.2611 5.26767C16.0483 5.26767 15.8355 5.05488 15.8355 4.62925V2.28828C15.8355 2.07546 15.6227 1.64983 15.1971 1.64983H12.856C12.6432 1.64983 12.2176 1.86265 12.2176 2.28828V4.84205C12.2176 5.05486 12.0048 5.26768 11.792 5.4805C10.9407 5.69331 9.87674 6.11894 9.23829 6.54457C9.02548 6.75739 8.81256 6.54457 8.59974 6.54457L6.68449 4.62925C6.47168 4.41644 6.046 4.41644 5.83318 4.62925L4.13069 6.33174C3.91788 6.54456 3.91788 6.97021 4.13069 7.18302L6.04607 9.09834C6.25889 9.31115 6.25889 9.52397 6.04607 9.73679C5.62044 10.588 5.19482 11.4393 4.982 12.2906C4.982 12.5034 4.76908 12.7162 4.34345 12.7162H1.78978C1.57697 12.7162 1.57694 12.7162 1.36413 12.929C1.15131 13.1418 1.15124 13.1418 1.15124 13.3546V15.6956C1.15124 15.9084 1.36415 16.3341 1.78978 16.3341H4.34345C4.55627 16.3341 4.76919 16.5469 4.982 16.7597C5.19482 17.6109 5.62044 18.675 6.04607 19.3134C6.25889 19.5263 6.04607 19.7391 6.04607 19.9519L4.13069 21.8672C3.91788 22.08 3.91793 22.08 3.91793 22.2928C3.91793 22.5057 3.91788 22.5057 4.13069 22.7185L5.83318 24.421C6.046 24.6338 6.47168 24.6338 6.68449 24.421L8.59974 22.5057C8.81256 22.2928 9.0254 22.2928 9.0254 22.2928Z"
                        fill="#631363"
                        stroke="#631363"
                        stroke-width="0.5"
                        stroke-miterlimit="10"
                      />
                    </svg>
                  </span>
                  <span className="ml-[8px] text-[16px] lg:text-[22px] text-darkSilverColor font-bold">
                    Settings
                  </span>
                </div>
              </Link>

              <div
                onClick={() => setShowLogoutDialog(true)}
                className="mt-[7px] cursor-pointer flex mb-[32px] items-center">
                <span className="min-w-[36px]">
                  <svg
                    width="31"
                    height="30"
                    viewBox="0 0 31 30"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M30.5198 14.1351C30.307 13.9222 30.307 13.7094 30.0942 13.7094L25.1995 8.81469C24.561 8.17624 23.4969 8.17624 22.8584 8.81469C22.22 9.45313 22.22 10.5172 22.8584 11.1557L24.9866 13.2838H17.3253C16.2612 13.2838 15.6228 13.9223 15.6228 14.9863C15.6228 16.0504 16.2612 16.6888 17.3253 16.6888H24.9866L22.8584 18.817C22.22 19.4554 22.22 20.5195 22.8584 21.1579C23.284 21.5836 23.7097 21.5836 23.9225 21.5836C24.1353 21.5836 24.7738 21.3708 24.9866 21.1579L29.8813 16.2632C30.0941 16.0504 30.3069 15.8376 30.3069 15.8376C30.7326 14.9863 30.7326 14.7735 30.5198 14.1351Z"
                      fill="#631363"
                    />
                    <path
                      d="M21.5814 24.9886C19.6661 26.0527 17.7507 26.4783 15.8354 26.4783C9.45094 26.4783 4.34334 21.3708 4.34334 14.9863C4.34334 8.60188 9.45094 3.49431 15.8354 3.49431C17.7507 3.49431 19.8789 3.91993 21.5814 4.984C22.4327 5.40963 23.4967 5.19684 23.9223 4.34559C24.3479 3.49433 24.1351 2.43024 23.2839 2.00461C20.9429 0.94054 18.3891 0.0892944 15.8354 0.0892944C7.53561 0.0892944 0.938354 6.68655 0.938354 14.9863C0.938354 23.2861 7.53561 29.8833 15.8354 29.8833C18.3891 29.8833 20.9429 29.2449 23.2839 27.968C24.1351 27.5424 24.3479 26.4783 23.9223 25.627C23.4967 24.7758 22.4327 24.563 21.5814 24.9886Z"
                      fill="#631363"
                    />
                  </svg>
                </span>
                <span className="ml-[8px] text-darkSilverColor  text-[16px] lg:text-[22px] font-bold">
                  Log Out
                </span>
              </div>
              <Dialog
                open={showLogoutDialog}
                onOpenChange={setShowLogoutDialog}>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle className="text-[#6d6d6d] font-bold">
                      Confirm Logout
                    </DialogTitle>
                    <DialogDescription className="font-bold text-[#6d6d6d]">
                      Are you sure you want to log out of your account?
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter className="sm:justify-end gap-2 mt-4">
                    <Button
                      variant="outline"
                      onClick={() => setShowLogoutDialog(false)}
                      className="bg-red">
                      Cancel
                    </Button>
                    <Button
                      onClick={() => {
                        setShowLogoutDialog(false);
                        onSignOut();
                      }}
                      className="bg-[#631363] text-white hover:bg-[#4e0f4e]">
                      Yes, Log Out
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DrawerDashBoard;
