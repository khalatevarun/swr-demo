import { useEffect, useState } from "react";

const elementCallbacks = new Map<
HTMLElement,
(isInViewport: boolean) => void
>();

let sharedObserver: IntersectionObserver | undefined;


function getObserver(): IntersectionObserver {
    if (!sharedObserver) {
      sharedObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const callback = elementCallbacks.get(entry.target as HTMLElement);
            if (callback) {
              callback(entry.isIntersecting);
            }
          }
        },
        { rootMargin: "30px 0px" },
      );
    }
    return sharedObserver!;
  }

const useInViewport = (ref: React.RefObject<HTMLElement|null>) => {

   const [isinView, setIsInView] = useState(false);
    
    useEffect(()=>{
        const element = ref.current;
        if(!element) return;
        if(!elementCallbacks.has(element)){
            elementCallbacks.set(element, (isInViewport) => {
                setIsInView(isInViewport);
            });
        }
        const observer = getObserver();
        observer.observe(element);
        return () => {
            observer.unobserve(element);
            elementCallbacks.delete(element);
        };
    }, []);

    return isinView;
}

export default useInViewport;